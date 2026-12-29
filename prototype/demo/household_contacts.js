// The live roster is always the selected member's. A person known to somebody
// else is still a stranger until this member meets them. Never swap the world,
// its saved names, home assignments, map progress or the tablet's inventory.
function householdContacts(ctx){
  const {copy,hero}=ctx;
  const histories=['npcChatSeen','talkSeen','letterSeen','parentLines'];
  const personalLetter=l=>l&&Object.hasOwn(l,'from')&&!l.springFarm&&!l.orchardHandover;
  const residentIds=()=>new Set(ctx.state.members.map(p=>p.contactId).filter(Boolean));
  const people=()=>new Map(socialState.world.map(v=>[v.id,v]));
  function remember(p){
    const {contacts,...phone}=phoneBookSnapshot();
    const {archive,decayDay,nextVisit,guest}=socialState;
    p.contacts=copy(Object.fromEntries(contacts.map(c=>[c.id,c])));
    const history=Object.fromEntries(histories.map(k=>[k,lifeFlags[k]||{}]));
    const mail=lifeFlags.mail;
    // Farm invitations, quest letters and notices continue to use the shared
    // mailbox. A friend's reply belongs to the person who wrote to them.
    const letters=mail&&{box:mail.box.filter(personalLetter),queue:mail.queue.filter(personalLetter),
      day:mail.day,sent:mail.sent,planned:mail.planned};
    p.phoneBook=copy({...phone,archive,decayDay,nextVisit,history,letters,
      guest:guest?.phase==='scheduled'?{...guest,npc:undefined}:null});
  }
  function activate(p){
    setContactsOpen(false);
    const phone=p.phoneBook||{}, hidden=residentIds(), world=people();
    const contacts=[];
    for(const [id,entry] of Object.entries(p.contacts||{})){
      if(!entry||hidden.has(id)||id.startsWith('autumn_')&&id!=='autumn_jian')continue;
      const person=world.get(id);
      // A nickname, friendship, family role and memories belong to the pair.
      // Appearance edits made in the character editor belong to the NPC.
      const contact={...entry,id};
      if(person){
        contact.name=person.name;
        contact.look=person.look;
        contact.personality=person.personality;
        if(contact.customTraits)contact.customTraits=person.personality;
      }
      contacts.push(contact);
    }
    const data={...phone,contacts,rosterVersion:2,householdMember:p.id};
    restorePhoneBook(data,true);
    restoreContactHistory(data);
    restoreContactPersonalities(data);
    for(const key of histories)lifeFlags[key]=phone.history?.[key]||{};
    if(lifeFlags.mail||phone.letters){
      const m=mailState();
      for(const key of ['day','sent','planned']){
        const value=phone.letters?.[key];
        m[key]=Number.isInteger(value)?value:key==='sent'?0:-1;
      }
      for(const k of ['queue','box']){
        const personal=Array.isArray(phone.letters?.[k])?phone.letters[k].filter(personalLetter):[];
        m[k]=m[k].filter(l=>!personalLetter(l)).concat(personal);
      }
    }
    // The only copy of the active member's profile lives in the normal save.
    delete p.contacts;delete p.phoneBook;
    contactsList.replaceChildren();contactActions.replaceChildren();contactsSig='';
    cny.actors=null;
  }
  function removeResident(p){
    const id=p.contactId;
    if(!id)return;
    const prior=p.formerContacts||={};
    for(const q of ctx.state.members){
      const saved=q===hero()?socialState.contacts.find(c=>c.id===id):q.contacts?.[id];
      if(saved&&q!==p)prior[q.id]=copy(saved);
      if(q.contacts)delete q.contacts[id];
      if(q.phoneBook?.guest?.id===id)q.phoneBook.guest=null;
      if(q.phoneBook?.waitingCall?.id===id)q.phoneBook.waitingCall=null;
      if(Array.isArray(q.phoneBook?.giftCalls))q.phoneBook.giftCalls=q.phoneBook.giftCalls.filter(g=>g?.id!==id);
    }
    socialState.contacts=socialState.contacts.filter(c=>c.id!==id);
    if(socialState.guest?.id===id)socialState.guest=null;
    if(phoneCall.contactId===id)Object.assign(phoneCall,{phase:'idle',contactId:null});
    giftCalls=giftCalls.filter(q=>q.id!==id);
    contactsSig='';
  }
  function moveIn(p){
    // The inviting member's NPC record is not the new member's own roster.
    delete p.contacts;delete p.phoneBook;
    removeResident(p);
  }
  function moveOut(p){
    if(!p.contactId)return;
    const id=p.contactId;
    const person=socialState.world.find(v=>v.id===id);
    if(person)Object.assign(person,{name:p.name,look:copy(p.look),personality:copy(p.traits)});
    for(const q of ctx.state.members){
      const former=p.formerContacts?.[q.id];
      if(!former)continue;
      const contact={...former,id,name:p.name,look:copy(p.look),personality:copy(p.traits)};
      if(contact.customTraits)contact.customTraits=copy(p.traits);
      if(q!==hero())(q.contacts||={})[id]=contact;
      else if(!socialState.contacts.some(c=>c.id===id))socialState.contacts.push(contact);
    }
    contactsSig='';
  }
  function restore(social){
    // Early household saves kept a map of relationship fields without NPC
    // identifiers inside each entry. Rehydrate those entries only, never
    // populate a new member from someone else's phone.
    const identities=people();
    for(const c of [...DEFAULT_CONTACTS,...socialState.contacts])identities.set(c.id,c);
    for(const p of ctx.state.members){
      for(const key of ['contacts','phoneBook','formerContacts']){
        const table=p[key];
        if(!table||typeof table!=='object'||Array.isArray(table))delete p[key];
      }
      if(p!==hero()&&p.contacts&&!p.phoneBook){
        for(const [id,entry] of Object.entries(p.contacts)){
          if(!entry||typeof entry!=='object'){delete p.contacts[id];continue;}
          const person=identities.get(id);
          if(!person||entry.name)continue;
          const {name,look,personality,kin,nickname,customTraits}=person;
          p.contacts[id]={id,name,look,personality,kin,nickname,customTraits,...entry};
        }
      }
      if(p.contactId&&p.sourceContact&&!p.formerContacts)p.formerContacts={p0:p.sourceContact};
      removeResident(p);
    }
    if(!social?.householdMember&&hero().id!=='p0'){
      // The early prototype populated every new book with a copy of the
      // active roster at affinity 30 or 70, even without a single meeting.
      socialState.contacts=socialState.contacts.filter(c=>c.affinity!==(c.family?70:30)||
        c.memories?.length||c.love||Object.values(c.contactCounts||{}).some(Boolean));
    }
    contactsSig='';
  }
  return {remember,activate,moveIn,moveOut,restore};
}
