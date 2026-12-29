/* Every trophy in the game: the Province League title, one cup for each province and one for each of the 77 districts.
   A trophy is a body, handles, a base and an emblem that belongs to that place. Emblems are drawn on a 100 by 100 sheet, y upwards:
   colour, an optional | to repeat the piece mirrored, then a shape and its numbers. */
const DISTRICTS={
 koshi:`bhojpur|Bhojpur|भोजपुर|Khukuri makers|w p 30 34 52 44 70 62 92 86 90 60 76 40 56 26 36 22;n p 8 14 30 34 36 22 14 3;y p 27 39 40 26 35 19 22 32
dhankuta|Dhankuta|धनकुटा|Hill avocados|g e 50 46 31 40;y e 50 44 23 31;n c 50 36 12;n r 48 84 4 10
ilam|Ilam|इलाम|Tea gardens|g |~ 50 14 22 30 6 70 36 58;t ~ 50 16 41 60 50 96 59 60
jhapa|Jhapa|झापा|Wild elephants on the plains|e e 42 52 32 22;e c 75 60 16;e r 16 12 12 36;e r 34 12 11 30;e r 54 12 12 36;e p 84 66 96 50 96 20 89 20 89 44 80 48;k e 70 60 9 13;w p 82 48 99 58 86 42
khotang|Khotang|खोटाङ|Halesi cave|n ~ 6 10 14 64 50 92 86 64 94 10;k ~ 26 11 32 50 50 66 68 50 74 11;y X 50 14 44
morang|Morang|मोरङ|Industry of Biratnagar|e Q 40 40 32 10;k c 40 40 13;o Q 76 76 19 8;k c 76 76 7
okhaldhunga|Okhaldhunga|ओखलढुंगा|The stone mortar|e p 16 56 84 56 74 26 62 12 38 12 26 26;k e 50 56 34 7;n p 54 56 76 98 86 93 66 54
panchthar|Panchthar|पाँचथर|Chyabrung drum|n r 18 30 64 38;r r 18 44 64 10;y |r 32 30 3 38;w |e 18 49 8 21;n p 58 72 92 96 95 91 62 67
sankhuwasabha|Sankhuwasabha|संखुवासभा|Makalu and the Arun river|e M 50 28 46 66;b W 20;s W 8
solukhumbu|Solukhumbu|सोलुखुम्बु|Everest, the roof of the world|e M 22 8 24 46;k M 56 8 42 66;n r 55 72 2 24;r p 57 97 78 90 57 83
sunsari|Sunsari|सुनसरी|Birds of Koshi Tappu|w ~ 26 48 50 64 74 50 62 36 40 36;w p 65 50 73 50 72 86 65 86;r c 68 87 6;o p 72 91 94 84 72 83;k r 46 8 2 30;k r 56 8 2 30;k p 32 52 8 36 40 40;b W 2
taplejung|Taplejung|ताप्लेजुङ|Five treasures of Kanchenjunga|e M 14 12 14 34;e M 86 12 14 34;s M 32 12 18 52;s M 68 12 18 52;e M 50 12 22 80
terhathum|Terhathum|तेह्रथुम|Rhododendron forests|g |e 20 20 20 8;r P 50 54 5 22 18;p P 50 54 5 11 9;y c 50 54 6
udayapur|Udayapur|उदयपुर|Triyuga, the three rivers|g H 50 60 38 36;b W 50;t W 32;s W 14`,
 madhesh:`saptari|Saptari|सप्तरी|Fish of the Koshi|s ~ 6 50 34 74 72 54 72 46 34 26;t p 66 50 96 76 86 50 96 24;y e 38 50 14 9;k c 20 55 4
siraha|Siraha|सिराहा|Salahesh flower garden|n r 48 4 4 44;g |~ 50 14 30 18 16 36 40 32;y P 50 62 8 24 11;o c 50 62 13
dhanusha|Dhanusha|धनुषा|The broken bow of Dhanushadham|n A 26 50 46 38 -76 76;w r 35 6 2 88;o r 4 48 80 4;r p 80 40 99 50 80 60;g p 0 40 14 48 14 52 0 60
mahottari|Mahottari|महोत्तरी|Temple in the water at Jaleshwar|b W 10;s W 0;w r 32 20 36 22;k D 50 20 7 16;o T 50 42 56 2
sarlahi|Sarlahi|सर्लाही|Sugar cane fields|g r 28 4 11 66;t r 44 4 11 80;g r 60 4 11 62;y r 27 24 13 3;y r 43 38 13 3;y r 59 22 13 3;y r 27 48 13 3;y r 43 62 13 3;g |p 50 82 90 99 80 78 54 74
rautahat|Rautahat|रौतहट|Rice of the Terai|g p 48 2 52 2 54 90 50 90;w |e 38 76 7 12;w |e 36 54 7 12;w |e 38 32 7 12;w e 51 90 7 10
bara|Bara|बारा|Old city of Simraungadh|n |r 12 12 18 54;o A 50 42 26 16 0 180;e r 6 66 88 9;e r 6 4 88 8;n |r 10 75 12 10;n |r 30 75 12 10
parsa|Parsa|पर्सा|Birgunj clock tower|w r 34 4 32 68;o r 28 72 44 5;r p 32 77 68 77 50 99;k c 50 56 12;y c 50 56 10;k r 49 56 2 8;k r 50 55 7 2;k D 50 4 7 20`,
 bagmati:`sindhuli|Sindhuli|सिन्धुली|Sindhuligadhi fort|r p 10 92 90 92 86 40 50 4 14 40;w r 28 38 44 24;w r 28 62 9 9;w r 45.5 62 9 9;w r 63 62 9 9;k D 50 38 6 16
ramechhap|Ramechhap|रामेछाप|Junar, the sweet orange|n r 48 76 4 14;o c 50 42 36;y A 50 42 29 25 100 170;g ~ 52 80 66 99 92 92 72 78
dolakha|Dolakha|दोलखा|Twin summits of Gaurishankar|e M 32 12 32 66;s M 70 12 28 84;g H 50 4 48 18
sindhupalchok|Sindhupalchok|सिन्धुपाल्चोक|Wild water of the Bhote Koshi|r ~ 4 48 50 36 96 52 50 58;o p 40 50 60 50 56 72 44 72;k c 50 80 9;y p 14 86 18 90 88 58 84 54;b W 20;s W 6
rasuwa|Rasuwa|रसुवा|Holy lake of Gosaikunda|e M 20 34 22 44;e M 82 34 20 40;b e 50 26 46 18;y X 50 22 74
dhading|Dhading|धादिङ|Fresh vegetable farms|r c 30 54 14;g c 50 62 15;r c 71 54 13;g p 46 74 50 94 54 74;n p 10 48 90 48 76 8 24 8;y r 14 32 72 4;y r 20 18 60 4
nuwakot|Nuwakot|नुवाकोट|The seven-storey palace|n r 24 4 52 28;o r 18 32 64 5;n r 29 37 42 22;o r 23 59 54 5;n r 34 64 32 12;r p 16 76 84 76 50 98;k |r 33 42 8 11;k |r 30 12 8 11;k D 50 4 6 18
kathmandu|Kathmandu|काठमाडौँ|The all-seeing stupa|e r 4 4 92 7;w D 50 11 42 34;y r 35 45 30 16;w |e 42.5 54 5 3.4;b |c 42.5 54 2.4;r r 49 46 2 5;y p 38 61 62 61 50 88;o c 50 91 5
bhaktapur|Bhaktapur|भक्तपुर|Nyatapola, five roofs|e r 14 2 72 5;e r 21 7 58 5;e r 28 12 44 5;r T 50 17 66 5
lalitpur|Lalitpur|ललितपुर|The stone temple of Patan|e r 16 4 68 6;w r 22 10 56 20;k |r 30 10 7 14;k r 46.5 10 7 14;e r 18 30 64 6;e |~ 20 36 22 52 28 62 34 52 36 36;o ~ 36 36 38 66 50 92 62 66 64 36;y c 50 93 5
kavre|Kavrepalanchok|काभ्रेपलाञ्चोक|Prayer wheels of Namobuddha|n r 46 2 8 94;r r 24 24 52 46;y r 22 62 56 7;y r 22 24 56 7;w c 50 46 9;o D 50 70 32 14
makwanpur|Makwanpur|मकवानपुर|The Daman view tower|g H 50 2 46 22;w r 43 14 14 48;e p 26 62 74 62 66 76 34 76;y r 33 67 34 5;r p 28 76 72 76 50 92;k r 49 90 2 10
chitwan|Chitwan|चितवन|One-horned rhino|e ~ 6 40 14 66 42 72 68 66 86 58 95 40 84 28 68 34 30 28;e r 18 6 13 30;e r 56 6 13 32;w p 84 50 99 76 95 44;k c 79 48 3;e p 66 62 70 80 78 62`,
 gandaki:`gorkha|Gorkha|गोरखा|Crown of Gorkha palace|y p 10 26 14 78 32 50 50 88 68 50 86 78 90 26;r r 10 12 80 15;b c 50 20 5;g |c 26 20 5;r |c 14 80 5;r c 50 90 6
manang|Manang|मनाङ|High lake of Tilicho|s M 26 40 28 48;e M 72 40 28 56;b e 50 28 46 16;t e 50 30 30 8
mustang|Mustang|मुस्ताङ|Chortens of Lo Manthang|w r 18 4 64 11;r r 24 15 52 9;w D 50 24 24 28;y r 40 52 20 8;o p 42 60 58 60 50 88;y c 50 91 6
myagdi|Myagdi|म्याग्दी|Dhaulagiri from Poon Hill|o c 80 78 14;s M 46 8 44 84
kaski|Kaski|कास्की|Machhapuchhre and Phewa|e p 4 28 38 86 46 76 54 95 96 28;w p 24 62 38 86 46 76 54 95 74 62 64 68 55 58 44 68 34 58;b W 14;r p 28 24 72 24 64 12 36 12;s W 0
lamjung|Lamjung|लमजुङ|Wild honey|y N 50 78 20 6;o N 32.500 47 20 6;y N 67.500 47 20 6;o N 50 17 20 6;k e 67 47 6 9;w |...
tanahun|Tanahun|तनहुँ|Birthplace of the poet Bhanubhakta|n r 4 18 92 6;w |p 50 24 94 32 94 82 50 72;k |r 58 62 28 3;k |r 58 52 28 3;k |r 58 42 28 3;r r 49 20 2 54
nawalpur|Nawalpur|नवलपुर|Gharials of the Narayani|g p 2 34 26 54 52 58 68 52 99 44 99 39 70 38 50 32 26 32;w p 72 39 97 40 84 34;k c 66 50 3;g p 28 36 22 22 34 22 38 34;g p 52 34 50 22 60 22 62 36;b W 8
syangja|Syangja|स्याङ्जा|Power of the Kali Gandaki|e p 8 12 92 12 82 72 18 72;s r 32 12 36 52;b W 2;y p 60 99 30 52 46 52 38 18 72 62 54 62
parbat|Parbat|पर्वत|The bridge of Kushma|e |r 8 6 9 84;k A 50 100 44 41 196 344;n r 0 36 100 6;k |r 28 40 2 24;k |r 38 40 2 20;k r 49 40 2 18;s W 4
baglung|Baglung|बागलुङ|Shaligram from the river|k e 50 48 44 40;y a 48 48 30 25;y a 52 46 19 14;y c 54 45 8`,
 lumbini:`rukumeast|Rukum East|रुकुम पूर्व|Sisne peak by moonlight|v M 44 8 42 78;y A 82 76 15 9 -110 110
rolpa|Rolpa|रोल्पा|Magar songs and the madal|n p 12 32 12 68 36 78 64 78 88 68 88 32 64 22 36 22;y |p 18 34 40 76 44 76 22 32;r r 45 22 10 56;w |e 12 50 7 18
pyuthan|Pyuthan|प्युठान|Swargadwari, the gate of heaven|w |r 8 6 15 56;r A 50 62 42 27 0 180;e r 24 6 52 7;e r 32 13 36 7;e r 40 20 20 7;y * 50 52 16 8
gulmi|Gulmi|गुल्मी|Coffee country|n e 36 46 24 36;k p 34 78 38 78 32 54 42 40 36 14 40 14 46 42 36 55;r c 74 58 15;r c 80 30 13;g ~ 60 74 72 97 98 92 82 76
arghakhanchi|Arghakhanchi|अर्घाखाँची|Bell of Supa Deurali|y a 50 86 11 6;y p 14 22 26 38 32 64 42 78 58 78 68 64 74 38 86 22;n r 12 15 76 8;n c 50 10 8;r r 30 44 40 5
palpa|Palpa|पाल्पा|The karuwa of Tansen|o p 36 6 56 6 54 22 38 22;y r 28 2 36 7;o e 46 38 30 24;y r 18 36 56 4;o r 36 58 20 22;y e 46 82 17 6;o p 68 48 90 74 98 70 80 36
parasi|Parasi|परासी|The Ramgram stupa|n r 2 4 96 8;o D 50 12 44 40;n r 47 48 6 24;g c 50 82 16;g |c 35 74 11
rupandehi|Rupandehi|रूपन्देही|Lotus of Lumbini|p |~ 50 18 16 24 2 54 34 48;r |~ 50 18 26 44 22 80 46 56;p ~ 50 16 35 52 50 94 65 52;g e 50 14 40 7
kapilvastu|Kapilvastu|कपिलवस्तु|Leaf of the bodhi tree|g ~ 50 99 44 74 8 58 12 30 50 16 88 30 92 58 56 74;y r 49 2 2 84;y |p 50 34 78 50 78 47 50 30;y |p 50 50 74 64 74 61 50 46
dang|Dang|दाङ|Sunrise over the wide valley|y * 50 54 42 14;o c 50 54 20;g H 20 10 30 42;g H 82 10 30 38;t r 0 2 100 12
banke|Banke|बाँके|Tanga carts of Nepalgunj|n K 50 50 40 8;n a 50 50 46 37;y a 50 50 46 43;r c 50 50 10
bardiya|Bardiya|बर्दिया|Royal Bengal tiger|o |c 22 78 13;w |c 22 78 7;o c 50 46 38;w |e 38 30 15 12;w |e 34 54 8 6;k |c 35 54 4;k p 42 42 58 42 50 32;k |p 13 48 30 46 14 40;k |p 16 66 30 62 20 58;k p 45 84 55 84 50 64;k |p 32 80 39 82 40 66`,
 karnali:`dolpa|Dolpa|डोल्पा|Phoksundo lake|e M 20 32 20 56;e M 80 32 20 56;t ~ 50 78 18 44 20 16 50 4 80 16 82 44;s e 50 28 20 9
mugu|Mugu|मुगु|Rara, queen of lakes|y c 50 78 15;g |p 0 34 14 82 28 34;g |p 18 34 30 70 42 34;b e 50 26 48 20;s e 50 28 28 7
humla|Humla|हुम्ला|Yaks of the Limi valley|n ~ 6 30 10 66 40 78 68 68 88 60 95 42 82 34 70 28 40 16;n r 20 2 12 22;n r 58 2 12 28;w p 76 62 70 90 78 88 82 64;w p 86 60 98 84 99 74 91 54;k p 12 60 0 14 16 34;k c 86 48 3
jumla|Jumla|जुम्ला|Red apples|r e 35 42 25 34;r e 65 42 25 34;w e 26 54 6 11;n r 48 70 4 20;g ~ 52 82 64 99 90 95 72 80
kalikot|Kalikot|कालिकोट|Pachaljharana waterfall|n |p 4 6 36 6 38 92 8 84;s r 36 10 28 82;w r 41 12 5 78;w r 54 12 5 70;b e 50 10 48 9;g |c 16 88 11
dailekh|Dailekh|दैलेख|The eternal flames|e r 14 2 72 10;r F 50 12 82;o F 50 12 60;y F 50 12 36
jajarkot|Jajarkot|जाजरकोट|Healing herbs of the hills|g r 48 2 4 66;g |~ 50 20 24 22 8 46 38 42;t |~ 50 42 30 46 18 72 44 64;v P 50 80 6 11 8;y c 50 80 6
rukumwest|Rukum West|रुकुम पश्चिम|Fifty-two lakes|g H 20 34 24 42;t H 52 34 28 60;g H 84 34 20 34;b e 26 24 24 9;b e 74 20 24 9;b e 46 6 20 6
salyan|Salyan|सल्यान|Ginger of the mid hills|y ~ 4 38 22 54 30 86 46 62 62 66 76 94 82 60 98 44 76 34 62 10 46 32 24 20;n r 26 60 10 3;n r 72 66 10 3;n r 56 26 10 3
surkhet|Surkhet|सुर्खेत|Bulbule springs|e r 24 2 52 8;e r 43 8 14 22;e e 50 32 42 9;b e 50 34 35 5;s |A 32 46 18 13 0 180;s r 46.5 34 7 50;s c 50 86 8`,
 sudurpashchim:`bajura|Bajura|बाजुरा|Garlands for Badimalika|g a 50 54 40 32;o P 50 54 12 37 9;r P 50 54 12 37 4;y F 50 44 34;n ~ 28 46 50 26 72 46 50 40
bajhang|Bajhang|बझाङ|Stars over Saipal|v M 36 8 34 70;s M 72 8 26 50;y * 74 82 14 5;y * 14 86 9 5
darchula|Darchula|दार्चुला|Yarsagumba|o e 14 22 11 9;y e 28 18 11 9;o e 42 17 11 9;y e 56 20 11 9;n p 58 22 66 22 80 72 72 74;n ~ 72 70 74 96 86 98 84 70;g |e 12 6 12 4
baitadi|Baitadi|बैतडी|The Deuda dance circle|r p 6 52 26 52 30 6 2 6;r c 16 66 10;b p 40 58 60 58 64 6 36 6;b c 50 73 11;g p 74 52 94 52 98 6 70 6;g c 84 66 10;y r 2 38 96 6
dadeldhura|Dadeldhura|डडेल्धुरा|Amargadhi fort|n |r 4 4 24 62;n |r 2 66 8 9;n |r 12 66 8 9;n |r 22 66 8 9;e r 28 4 44 46;k D 50 4 11 30;k r 49 50 2 46;r p 51 97 76 87 51 77
doti|Doti|डोटी|Shaileshwari temple|e r 12 2 76 8;w r 28 10 44 20;k D 50 10 8 16;r T 50 30 80 2;y |r 34 10 3 20
achham|Achham|अछाम|Lakes and meadows of Ramaroshan|g N 50 50 48 12;t c 50 50 40;b P 50 50 8 28 8;s c 50 50 12
kailali|Kailali|कैलाली|The Karnali bridge|w |p 50 94 98 36 94 36 50 87;w |p 50 82 76 36 72 36 50 75;w |p 50 68 60 36 56 36 50 58;o p 42 2 58 2 54 98 46 98;k r 0 30 100 7;b W 6
kanchanpur|Kanchanpur|कञ्चनपुर|Swamp deer of Shuklaphanta|o |p 46 50 34 68 12 72 4 97 11 97 20 80 30 78 28 98 35 98 42 72 52 56;n |e 22 46 13 6;n ~ 50 2 37 18 32 48 50 58 68 48 63 18;w e 50 14 9 9;k |c 41 38 4;k e 50 10 5 4`};
const PCUPS={koshi:['e M 50 8 48 88;r p 50 97 74 90 50 83','Everest over the east'],madhesh:['w r 12 6 76 30;k D 50 6 9 22;k |D 27 6 6 16;y |D 24 36 11 20;y D 50 36 17 34;r |c 24 60 4;r c 50 74 6','Janaki temple of Janakpur'],bagmati:['w D 50 6 46 38;y r 32 44 36 18;w |e 42 54 6 4;b |c 42 54 3;y T 50 62 34 3','Temples of the valley'],gandaki:['s p 2 10 38 82 47 70 56 98 98 10;w p 24 54 38 82 47 70 56 98 76 54 64 62 56 50 44 62 34 50;o c 84 84 10','The fishtail peak'],lumbini:['p |~ 50 8 6 16 0 56 32 46;p |~ 50 8 20 40 18 84 46 56;w ~ 50 6 32 50 50 98 68 50;y c 50 34 9','Where peace began'],karnali:['r P 50 50 7 28 18;p P 50 50 7 14 9;y * 50 50 15 9','Rhododendron of the wild west'],sudurpashchim:['o |p 46 40 30 60 6 66 0 99 9 99 18 76 28 74 24 99 33 99 42 68 54 46;n ~ 50 0 34 14 28 42 50 54 72 42 66 14;y * 50 34 12 5','Great deer of the far west']};
const CUPS={};let CUP_LIST=[];
{let i=0;for(const pr in DISTRICTS)for(const l of DISTRICTS[pr].split('\n')){const[id,n,np,why,...em]=l.split('|');CUPS[id]={id,pr,n:n+' Cup',np:np+' कप',place:n,why,em:em.join('|').replace(/;w \|\.\.\./,''),i:i++}}
 for(const c of CLUBS){CUPS['p_'+c.id]={id:'p_'+c.id,pr:c.id,big:1,n:c.name+' Province Cup',np:c.np+' प्रदेश कप',place:c.name,why:PCUPS[c.id][1],em:PCUPS[c.id][0],i:80+CLUBS.indexOf(c)}}
 CUPS.league={id:'league',big:2,n:'Province League',np:'प्रदेश लिग',place:'Nepal',why:'Champions of all seven provinces',em:'',i:90};CUP_LIST=Object.values(CUPS)}
const EMC={w:'#f4f1e8',y:'#ffc531',r:'#d3172e',b:'#1b57b8',g:'#2f8f3a',o:'#f07d1a',n:'#8a4f27',k:'#1d2429',e:'#93a1ab',s:'#5fb4e6',t:'#17a08d',p:'#f58ab0',v:'#6a4bb5'};
/* one piece of an emblem -> outlines */
function emShape(k,a,mir){
  const X=x=>((mir?100-x:x)-50)/100,Y=y=>(y-50)/100,out=[],poly=(p,smooth,col,hole)=>{const v=p.map(([x,y])=>new THREE.Vector2(X(x),Y(y))),s=new THREE.Shape();if(smooth){s.moveTo(v[0].x,v[0].y);s.splineThru(v.slice(1).concat([v[0]]))}else s.setFromPoints(v);if(hole)s.holes.push(new THREE.Path(hole.map(([x,y])=>new THREE.Vector2(X(x),Y(y)))));out.push([s,col])},
    ell=(x,y,rx,ry,a0=0,a1=6.2832,n=26)=>Array.from({length:n},(_,i)=>{const t=a0+(a1-a0)*i/(a1-a0>6.28?n:n-1);return[x+Math.cos(t)*rx,y+Math.sin(t)*ry]}),pts=()=>{const p=[];for(let i=0;i<a.length;i+=2)p.push([a[i],a[i+1]]);return p},[x,y,p,q]=a;
  if(k==='p')poly(pts());else if(k==='~')poly(pts(),1);else if(k==='c')poly(ell(x,y,p,p));else if(k==='e')poly(ell(x,y,p,q));else if(k==='r')poly([[x,y],[x+p,y],[x+p,y+q],[x,y+q]]);else if(k==='a')poly(ell(x,y,p,p),0,0,ell(x,y,q,q));
  else if(k==='A')poly(ell(x,y,p,p,a[4]*.01745,a[5]*.01745).concat(ell(x,y,q,q,a[4]*.01745,a[5]*.01745).reverse()));else if(k==='D')poly(ell(x,y,p,q,0,3.1416,20));
  else if(k==='N')poly(Array.from({length:q},(_,i)=>[x+Math.sin(i/q*6.2832)*p,y+Math.cos(i/q*6.2832)*p]));
  else if(k==='*')poly(Array.from({length:q*2},(_,i)=>{const r=i%2?p*.48:p,t=i/q*3.1416;return[x+Math.sin(t)*r,y+Math.cos(t)*r]}));
  else if(k==='Q')poly(Array.from({length:q*4},(_,i)=>{const r=i%4<2?p:p*.78,t=(i+(i%4<2?.15*(i%4?-1:1):0))/q*1.5708;return[x+Math.sin(t)*r,y+Math.cos(t)*r]}));
  else if(k==='K')for(let i=0;i<q/2;i++){const t=i/q*6.2832,c=Math.cos(t),s=Math.sin(t);poly([[x+c*p-s*2.4,y+s*p+c*2.4],[x+c*p+s*2.4,y+s*p-c*2.4],[x-c*p+s*2.4,y-s*p-c*2.4],[x-c*p-s*2.4,y-s*p+c*2.4]])}
  else if(k==='P')for(let i=0;i<p;i++){const t=i/p*6.2832;poly(ell(x+Math.sin(t)*q,y+Math.cos(t)*q,a[4],a[4],0,6.2832,16))}
  else if(k==='M'){const t=y+q;poly([[x-p,y],[x-p*.52,y+q*.42],[x-p*.36,y+q*.5],[x,t],[x+p*.3,y+q*.62],[x+p*.46,y+q*.5],[x+p,y]]);poly([[x-p*.24,y+q*.66],[x,t],[x+p*.22,y+q*.72],[x+p*.12,y+q*.62],[x+p*.03,y+q*.72],[x-p*.1,y+q*.56]],0,'w')}
  else if(k==='H')poly([[x-p,y]].concat(ell(x,y,p,q,3.1416,0,18)));
  else if(k==='W'){const t=[],b=[];for(let i=0;i<=30;i++){const u=4+i*92/30,v=Math.sin(i/30*18.85)*3.4;t.push([u,x+11+v]);b.push([u,x+v])}poly(t.concat(b.reverse()))}
  else if(k==='X')poly([[x-2,y],[x+2,y],[x+2,y+p*.55],[x+15,y+p*.62],[x+17,y+p*.95],[x+11,y+p*.72],[x+3,y+p*.68],[x+4,y+p*.86],[x,y+p],[x-4,y+p*.86],[x-3,y+p*.68],[x-11,y+p*.72],[x-17,y+p*.95],[x-15,y+p*.62],[x-2,y+p*.55]]);
  else if(k==='F')poly([[x,y],[x-p*.26,y+p*.16],[x-p*.27,y+p*.38],[x-p*.12,y+p*.62],[x-p*.13,y+p*.74],[x+p*.04,y+p],[x+p*.1,y+p*.7],[x+p*.22,y+p*.52],[x+p*.27,y+p*.3],[x+p*.2,y+p*.1]],1);
  else if(k==='T'){const n=q,top=98-y,h=top/(n+.35);for(let i=0;i<n;i++){const w=p*(1-i*.62/n)/2,b=y+i*h;poly([[x-w*.52,b],[x+w*.52,b],[x+w*.52,b+h*.5],[x-w*.52,b+h*.5]],0,'n');poly([[x-w,b+h*.34],[x-w*.98,b+h*.46],[x-w*.42,b+h],[x+w*.42,b+h],[x+w*.98,b+h*.46],[x+w,b+h*.34]])}poly([[x-2.5,y+n*h],[x+2.5,y+n*h],[x,98]],0,'y')}
  return out}
function emblem(src){const L=[];let z=0;for(const s of src.split(';')){const m=s.trim().match(/^(\w) (\|)?(\S) ?(.*)$/);if(!m)continue;const a=m[4].split(' ').map(Number);for(const mir of m[2]?[0,1]:[0]){for(const[sh,c]of emShape(m[3],a,mir)){const d=.05+.012*z;L.push([new THREE.ExtrudeGeometry(sh,{depth:d*2,bevelEnabled:true,bevelThickness:.012,bevelSize:.007,bevelSegments:1,curveSegments:8}),{p:[0,0,-d]},EMC[c||m[1]]])}}z++}return bake(L)}
/* bodies, as radius and height from the plinth up; the emblem stands on top, sits on the front, or fills a frame */
const BODY=[
 {p:[.16,0,.2,.03,.07,.1,.06,.28,.12,.34,.3,.46,.38,.68,.4,1],at:'front',y:.76,r:.4},
 {p:[.24,0,.24,.04,.08,.1,.05,.2,.1,.24,.05,.3,.05,.46,.2,.56,.26,.76,.24,.98],at:'top'},
 {p:[.22,0,.22,.05,.09,.12,.08,.3,.4,.42,.56,.6,.6,.72],at:'top'},
 {p:[.26,0,.2,.06,.34,.2,.42,.42,.34,.62,.17,.72,.15,.8,.3,.88],at:'top'},
 {plate:1,at:'plate'},
 {p:[.2,0,.2,.04,.06,.1,.06,.3,.28,.4,.32,.56,.22,.8,.36,1.04],at:'front',y:.54,r:.33},
 {col:1,p:[.3,0,.3,.06,.2,.1,.17,.5,.22,.56,.34,.62,.34,.68],at:'top',big:1},
 {p:[.18,0,.18,.03,.06,.1,.18,.3,.33,.56,.3,.72,.13,.86,.12,.96,.2,1.02],at:'front',y:.56,r:.35},
 {ring:1,at:'ring'},
 {p:[.26,0,.26,.05,.05,.14,.05,.3,.13,.36,.05,.42,.05,.5,.34,.56,.36,.7],at:'top'},
 {shield:1,at:'shield'},
 {p:[.24,0,.1,.08,.1,.12,.22,.2,.1,.28,.1,.32,.3,.44,.34,.9,.38,.94],at:'front',y:.68,r:.34},
 {star:1,at:'ring'},
 {p:[.34,0,.34,.08,.26,.08,.26,.16,.18,.16,.18,.24,.1,.24,.1,.32,.42,.5,.46,.56],at:'top',big:1},
 {p:[.14,0,.14,.03,.05,.08,.05,.18,.24,.3,.36,.44,.36,.6,.24,.74,.05,.8],at:'top'},
 {wings:1,p:[.24,0,.24,.05,.1,.12,.08,.4,.14,.46,.14,.5],at:'top',big:1},
 {p:[.3,0,.24,.1,.12,.2,.1,.4,.24,.5,.44,.56,.44,.62,.3,.66],at:'top'},
 {p:[.2,0,.24,.05,.32,.3,.36,.6,.32,.86,.26,1,.3,1.04],at:'front',y:.56,r:.36},
 {spiral:1,at:'top',big:1},
 {p:[.28,0,.28,.04,.18,.1,.14,.24,.2,.34,.14,.42,.38,.62,.34,.66,.44,.92],at:'front',y:.78,r:.42}];
const METAL=[['#ffc23a','#fff0c0'],['#dfe7ee','#8fa0ad'],['#e98f5e','#ffd9b8'],['#c8893a','#ffe0a0'],['#ffe08a','#d9dfe6']];
/* handles, drawn for the right side and mirrored: points from the rim down to the foot of the cup */
const GRIP=[null,[[1,.94],[1.55,1.02],[1.62,.62],[1.02,.46]],[[1,.9],[1.7,.86],[1.35,.6],[1.72,.42],[.9,.4]],[[.95,.98],[1.25,1.3],[1.75,1],[1.4,.5],[.8,.42]],[[1,.8],[1.4,.98],[1.5,.7],[1.2,.62],[1.24,.8]],[[1.02,.88],[1.6,.88],[1.6,.5],[.95,.5]],[[.9,.96],[1.9,1.22],[1.5,.7],[.8,.36]],[[1,.7],[1.35,.3],[1.7,.62],[1.55,1.05]]];
const _tro={};
function trophyMesh(id){
  const c=CUPS[id],G=new THREE.Group(),i=c.i,round=i/20|0,mat=(col,o={})=>new THREE.MeshStandardMaterial({color:new THREE.Color(col).convertSRGBToLinear(),metalness:.92,roughness:.24,envMap:studio(),envMapIntensity:1.25,side:THREE.DoubleSide,...o}),M=METAL[c.big?0:(i*2+round)%5],A=mat(M[0]),B=mat(M[1]),pc=club(c.pr||'bagmati').home,ca=[pc.c1,pc.c2,pc.c3].map(q=>lum(q)>.82?'#c8102e':q),E=mat(c.big===2?'#c8102e':ca[round%3],{metalness:.3,roughness:.35}),add=(g,m,x=0,y=0,z=0)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.castShadow=true;G.add(q);return q},
    lathe=(p,seg,k=1,s=1)=>{const v=[];for(let j=0;j<p.length;j+=2)v.push(new THREE.Vector2(p[j]*s,p[j+1]*k));return new THREE.LatheGeometry(v,seg)},tube=(P,r=.03)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),28,r,8),
    paint=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.25,roughness:.42,envMap:studio(),envMapIntensity:.85,side:THREE.DoubleSide});
  // plinth: round, square, eight-sided or stepped
  const ps=(i*3+round)%4,seg=[40,4,8,6][ps],bh=c.big?.3:[.2,.26,.16,.22][round%4],turn=seg===4?Math.PI/4:0;const b0=add(new THREE.CylinderGeometry(.4,.46,bh,seg),E,0,bh/2);b0.rotation.y=turn;const b1=add(new THREE.CylinderGeometry(.47,.5,.05,seg),B,0,.025);b1.rotation.y=turn;const b2=add(new THREE.CylinderGeometry(.36,.4,.04,seg),B,0,bh+.02);b2.rotation.y=turn;let y0=bh+.04;
  const em=(size,x,y,z)=>{if(!c.em)return;const q=add(emblem(c.em),paint,x,y,z);q.scale.setScalar(size);q.scale.z=size*.8;return q};
  if(c.big===2){ // the league title: a tall two-handled cup with the flag of Nepal on its lid
    const p=[.24,0,.26,.04,.1,.12,.07,.26,.15,.32,.08,.38,.3,.56,.4,.78,.42,1.1,.46,1.16];add(lathe(p,56),A,0,y0);add(new THREE.CylinderGeometry(.415,.4,.13,56,1,true),mat('#c8102e',{metalness:.4}),0,y0+.95);add(new THREE.CylinderGeometry(.402,.375,.1,56,1,true),mat('#0f3a99',{metalness:.4}),0,y0+.79);
    add(lathe([.46,0,.4,.06,.24,.16,.08,.22,.04,.26,.001,.27],56),B,0,y0+1.16);for(const s of[-1,1]){add(tube([[.41,1.06],[.72,1.2],[.78,.86],[.5,.62],[.22,.5]].map(([x,y])=>new THREE.Vector3(x*s,y,0)),.036),A,0,y0);add(new THREE.SphereGeometry(.06,16,12),B,.74*s,y0+1.13)}
    const f=add(emblem('n r 20 0 4 100;b p 24 98 84 62 48 62 84 26 24 26;r p 27 91 72 65 41 59 74 30 27 30;w A 42 68 9 5 180 360;w * 42 44 9 12'),paint,.09,y0+1.62);f.scale.set(.42,.42,.3);
    for(let k=0;k<7;k++){const a=(k-3)*.36,q=add(new THREE.SphereGeometry(.045,14,10),mat(club(CLUBS[k].id).home.c1,{metalness:.35}),Math.sin(a)*.385,y0+.68,Math.cos(a)*.385)}
  }else{
    const n=c.big?[0,2,13,16,9,19,3][i-80]:i%20,D=BODY[n],sg=c.big?48:[48,8,48,6][round%4],s=c.big?1.15:1,H=(D.p?D.p[D.p.length-1]:1)*s;
    if(D.p)add(lathe(D.p,sg,s,s),A,0,y0);
    const g=c.big?1+(i%7):D.p&&!D.col&&!D.wings?(i*3+round*2)%8:0;if(GRIP[g]&&D.p){const top=D.p[D.p.length-2]*s,r=Math.max(top,.3);for(const q of[-1,1])add(tube(GRIP[g].map(([x,y])=>new THREE.Vector3(x*r*q,y*H,0)),.026*s),B,0,y0)}
    if(D.p&&!D.col&&round%2===1)add(new THREE.TorusGeometry(D.p[D.p.length-2]*s,.022,8,sg),B,0,y0+H).rotation.x=Math.PI/2;
    if(D.at==='plate'){add(new THREE.CylinderGeometry(.62,.62,.07,sg),A,0,y0+.72).rotation.x=Math.PI/2;add(new THREE.TorusGeometry(.6,.05,10,sg),B,0,y0+.72);add(new THREE.CylinderGeometry(.5,.5,.09,sg),E,0,y0+.72).rotation.x=Math.PI/2;add(new THREE.BoxGeometry(.3,.14,.16),B,0,y0+.06);em(.72,0,y0+.72,.03)}
    else if(D.at==='ring'){const st=D.star,N=st?[5,6,8,7][round%4]:0;if(st){const o=new THREE.Shape(Array.from({length:N*2},(_,j)=>{const r=j%2?.6:.82,t=j/N*Math.PI;return new THREE.Vector2(-Math.sin(t)*r,Math.cos(t)*r)}));add(new THREE.ExtrudeGeometry(o,{depth:.08,bevelEnabled:true,bevelSize:.015,bevelThickness:.02,bevelSegments:1}),A,0,y0+.8,-.04);add(new THREE.CylinderGeometry(.5,.5,.03,48),E,0,y0+.8,.07).rotation.x=Math.PI/2;add(new THREE.TorusGeometry(.5,.028,8,48),B,0,y0+.8,.08)}else{add(new THREE.TorusGeometry(.6,.075,12,sg),A,0,y0+.72);add(new THREE.TorusGeometry(.5,.02,8,sg),B,0,y0+.72)}add(new THREE.CylinderGeometry(.08,.16,.2,16),B,0,y0+.04);em(st?.7:.86,0,y0+(st?.8:.72),st?.1:0)}
    else if(D.at==='shield'){const f=k=>{const q=new THREE.Shape(),v=round%3;q.moveTo(-.56*k,.6*k);if(v===0){q.quadraticCurveTo(-.28*k,.5*k,0,.68*k);q.quadraticCurveTo(.28*k,.5*k,.56*k,.6*k)}else if(v===1){q.lineTo(0,.6*k);q.lineTo(.56*k,.6*k)}else{q.lineTo(-.3*k,.74*k);q.lineTo(.3*k,.74*k);q.lineTo(.56*k,.6*k)}q.quadraticCurveTo(.62*k,-.2*k,0,-.68*k);q.quadraticCurveTo(-.62*k,-.2*k,-.56*k,.6*k);return q};add(new THREE.ExtrudeGeometry(f(1),{depth:.08,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2}),A,0,y0+.72,-.04);add(new THREE.ExtrudeGeometry(f(.84),{depth:.1,bevelEnabled:false}),E,0,y0+.72,-.025);em(.68,0,y0+.76,.06);add(new THREE.BoxGeometry(.24,.2,.14),B,0,y0+.06)}
    else if(D.at==='front'){const L=c.big?.56:.45;const q=em(L,0,y0+D.y*s,D.r*s+.03);add(new THREE.CylinderGeometry(L*.62,L*.62,.03,40),E,0,y0+D.y*s,D.r*s-.02).rotation.x=Math.PI/2;
      if(round===2||c.big)add(new THREE.SphereGeometry(.1,20,14),B,0,y0+H+.07);else if(round===1){add(lathe([D.p[D.p.length-2],0,.2,.1,.05,.16,.07,.22,.001,.28],sg),B,0,y0+H)}}
    else{ // the emblem stands on the body
      if(D.wings)for(const q of[-1,1])for(let k=0;k<3;k++)add(tube([[.1,.42],[.34+.1*k,.36+.02*k],[.6+.06*k,.62+.1*k],[.5+.1*k,1.02+.12*k]].map(([x,y])=>new THREE.Vector3(x*q,y,0)),.03-.005*k),k%2?B:A,0,y0);
      if(D.spiral){for(let k=0;k<3;k++)add(tube(Array.from({length:16},(_,j)=>{const t=j/15,a=k*2.094+t*(3.2+round);return new THREE.Vector3(Math.cos(a)*(.3-.2*Math.sin(t*3.14)),t*.72,Math.sin(a)*(.3-.2*Math.sin(t*3.14)))}),.04),k===1?B:A,0,y0);add(new THREE.CylinderGeometry(.36,.3,.06,sg),B,0,y0+.74)}
      const yt=y0+(D.spiral?.77:H),S=(c.big?.95:D.big?.86:.72);em(S,0,yt+S*.47,0)}}
  const box=new THREE.Box3().setFromObject(G),h=box.max.y;G.userData.h=h;G.userData.w=Math.max(box.max.x,-box.min.x);return G}
/* bright panels in a dark room, so metal has something to mirror */
function studio(){if(_sky['#studio'])return _sky['#studio'];const s=new THREE.Scene(),p=(c,x,y,z,w,h)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};s.background=new THREE.Color('#3a4a55');p('#ffffff',-6,3,5,3,9);p('#fff3dc',6,5,4,4,5);p('#cfe4ff',0,8,0,9,5);p('#ffffff',3,0,8,1,8);p('#5b4a30',0,-6,0,14,14);p('#ffffff',-7,1,-5,2,8);p('#ffffff',7,1,-6,2,8);
  const g=new THREE.PMREMGenerator(ENV.r3),e=g.fromScene(s,.02).texture;g.dispose();return _sky['#studio']=e}
function freeMesh(G){G.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});G.parent?.remove(G)}
/* small picture of a trophy; dim = not won yet */
let troScene,troCam;
function trophyPic(id,size=220){
  const key=id+size;if(_tro[key])return _tro[key];if(!troScene){troScene=new THREE.Scene();troScene.add(new THREE.HemisphereLight('#ffffff','#8a7a5a',.6));const a=new THREE.DirectionalLight('#fff4e6',.9);a.position.set(2,3,4);troScene.add(a);troCam=new THREE.PerspectiveCamera(16,1,.1,40)}
  const G=trophyMesh(id);troScene.add(G);G.rotation.y=-.24;const h=G.userData.h,w=G.userData.w*2*.98,d=Math.max(h,w)/2/Math.tan(8*Math.PI/180)*1.1;troCam.position.set(0,h/2+d*.1,d);troCam.lookAt(0,h/2,0);
  const pr=R3.getPixelRatio(),s=H*.9,sh=R3.shadowMap.enabled;R3.shadowMap.enabled=false;R3.setViewport(0,0,s,s);R3.setScissor(0,0,s,s);R3.setScissorTest(true);R3.clear();R3.render(troScene,troCam);
  const c=mk(size,size),e=R3.domElement,x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(e,0,e.height-Math.round(s*pr),Math.round(s*pr),Math.round(s*pr),0,0,size,size);R3.setScissorTest(false);R3.setViewport(0,0,W,H);R3.shadowMap.enabled=sh;freeMesh(G);const u=c.toDataURL();if(!R3.getContext().isContextLost())_tro[key]=u;return u}
