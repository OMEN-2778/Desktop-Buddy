"""Build offline catalogs, enforcing parity of keys and named substitutions."""
import json
import re
from pathlib import Path


def unique(pairs):
    obj = {}
    for k, value in pairs:
        if k in obj:
            raise ValueError(f'Duplicate translation: {k}')
        obj[k] = value
    return obj


def catalogs():
    result = {'zh-CN': {}, 'en': {}}
    directory = Path(__file__).resolve().parents[1] / 'prototype/demo/locales'
    for path in sorted(directory.glob('*.json')):
        data = json.loads(path.read_text(encoding='utf-8'), object_pairs_hook=unique)
        for key, messages in data.items():
            name = f'{path.stem}.{key}'
            if set(messages) != result.keys():
                raise ValueError(f'{name}: expected zh-CN and en')
            fields = set()
            for lang, message in messages.items():
                if not isinstance(message, str) or not message.strip():
                    raise ValueError(f'{name}: empty {lang} string')
                # Life text uses Chinese tokens such as {书}, parsed by fill().
                # Legacy tutorial examples still use literal Chinese sample names.
                flags = re.ASCII if path.stem == 'guide' else 0
                fields.add(tuple(sorted(re.findall(r'\{(\w+)\}', message, flags))))
                result[lang][name] = message
            if len(fields) != 1:
                raise ValueError(f'{name}: placeholder mismatch')
    if 'settings.language' not in result['en']:
        raise ValueError('Missing settings catalog')
    return result


if __name__ == '__main__':
    for code, entries in catalogs().items():
        print(code, len(entries))
