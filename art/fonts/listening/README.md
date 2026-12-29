# Listening room fonts

SIL Open Font License 1.1. Each subset retains the copyright and license metadata.
The three license files are embedded in the offline game beside the typefaces.

* BuddyRoundSC uses [Resource Han Rounded CN Bold 0.990](https://github.com/CyanoHao/Resource-Han-Rounded/releases/tag/v0.990).
* BuddyRound uses [Nunito](https://github.com/google/fonts/tree/main/ofl/nunito) at weight 750.
* BuddyDigits uses [Pixelify Sans](https://github.com/google/fonts/tree/main/ofl/pixelifysans) at weight 700.

With fontTools installed, run `python tools/listening_fonts.py ResourceHanRoundedCN-Bold.ttf 'Nunito[wght].ttf' 'PixelifySans[wght].ttf'` after adding track names or controls. Missing characters fall back to the game font. Normal builds use the bundled subsets.
