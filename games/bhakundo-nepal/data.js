/* Bhakundo Nepal: clubs, squads, kits and saved settings. All players are fictional. */
const CLUBS = [
 {id:'koshi', name:'Koshi', np:'कोशी', code:'KOS', seat:'Biratnagar', nick:'Tea Garden Bulls', ground:'Purbeli Rangasala', land:'tower', sky:'day', stars:4, form:'4-3-3',
  home:{pat:'hoops',c1:'#0c7a43',c2:'#f4f6ee',c3:'#f2b705',shorts:'#f4f6ee',socks:'#0c7a43',collar:'v',sponsor:'इलाम चिया'},
  away:{pat:'sash',c1:'#f4f6ee',c2:'#0c7a43',c3:'#f2b705',shorts:'#0c7a43',socks:'#f4f6ee',collar:'crew',sponsor:'इलाम चिया'}},
 {id:'madhesh', name:'Madhesh', np:'मधेश', code:'MAD', seat:'Janakpur', nick:'Mithila Kings', ground:'Janaki Rangasala', land:'palace', sky:'gold', stars:4, form:'4-4-2',
  home:{pat:'mithila',c1:'#f6b60a',c2:'#b3201f',c3:'#1c1712',shorts:'#1c1712',socks:'#f6b60a',collar:'crew',sponsor:'मिथिला आर्ट'},
  away:{pat:'pin',c1:'#241d1a',c2:'#f6b60a',c3:'#f6b60a',shorts:'#241d1a',socks:'#b3201f',collar:'v',sponsor:'मिथिला आर्ट'}},
 {id:'bagmati', name:'Bagmati', np:'बागमती', code:'BAG', seat:'Hetauda', nick:'Valley Guardians', ground:'Swayambhu Rangasala', land:'stupa', sky:'day', stars:5, form:'4-3-3',
  home:{pat:'pennant',c1:'#d3122f',c2:'#123a8f',c3:'#ffffff',shorts:'#123a8f',socks:'#d3122f',collar:'polo',sponsor:'हाम्रो मोमो'},
  away:{pat:'dhaka',c1:'#ffffff',c2:'#d3122f',c3:'#123a8f',shorts:'#ffffff',socks:'#ffffff',collar:'v',sponsor:'हाम्रो मोमो'}},
 {id:'gandaki', name:'Gandaki', np:'गण्डकी', code:'GAN', seat:'Pokhara', nick:'Fishtail Blues', ground:'Phewa Rangasala', land:'pagoda', sky:'dawn', stars:5, form:'4-3-3',
  home:{pat:'himal',c1:'#2b9be0',c2:'#ffffff',c3:'#0b2f66',shorts:'#0b2f66',socks:'#2b9be0',collar:'v',sponsor:'फेवाताल'},
  away:{pat:'himal',c1:'#0b2f66',c2:'#2b9be0',c3:'#ffffff',shorts:'#ffffff',socks:'#0b2f66',collar:'crew',sponsor:'फेवाताल'}},
 {id:'lumbini', name:'Lumbini', np:'लुम्बिनी', code:'LUM', seat:'Deukhuri', nick:'Lotus Lions', ground:'Shanti Rangasala', land:'peace', sky:'gold', stars:4, form:'4-4-2',
  home:{pat:'halves',c1:'#c4176c',c2:'#ffffff',c3:'#5a0f3c',shorts:'#ffffff',socks:'#c4176c',collar:'crew',sponsor:'शान्ति'},
  away:{pat:'lotus',c1:'#fdeaf2',c2:'#f49ac1',c3:'#5a0f3c',shorts:'#5a0f3c',socks:'#fdeaf2',collar:'v',sponsor:'शान्ति'}},
 {id:'karnali', name:'Karnali', np:'कर्णाली', code:'KAR', seat:'Birendranagar', nick:'River Wolves', ground:'Rara Rangasala', land:'shikhara', sky:'night', stars:3, form:'5-3-2',
  home:{pat:'waves',c1:'#12181d',c2:'#12b5ae',c3:'#ffffff',shorts:'#12181d',socks:'#12b5ae',collar:'v',sponsor:'रारा ताल'},
  away:{pat:'waves',c1:'#d8f3f0',c2:'#12b5ae',c3:'#12181d',shorts:'#12b5ae',socks:'#d8f3f0',collar:'crew',sponsor:'रारा ताल'}},
 {id:'sudurpashchim', name:'Sudurpashchim', np:'सुदूरपश्चिम', code:'SUD', seat:'Godawari', nick:'Far West Chargers', ground:'Khaptad Rangasala', land:'bridge', sky:'dawn', stars:3, form:'3-5-2',
  home:{pat:'stripes',c1:'#f0640f',c2:'#6b1d0a',c3:'#ffffff',shorts:'#6b1d0a',socks:'#f0640f',collar:'polo',sponsor:'खप्तड'},
  away:{pat:'chevron',c1:'#f7efe2',c2:'#f0640f',c3:'#6b1d0a',shorts:'#f7efe2',socks:'#6b1d0a',collar:'v',sponsor:'खप्तड'}},
];
const KEEPER_KIT = {pat:'gradient',c1:'#7d2ae8',c2:'#2a0e63',c3:'#ffffff',shorts:'#2a0e63',socks:'#7d2ae8',collar:'crew',sponsor:''};
const KEEPER_KIT2 = {pat:'gradient',c1:'#b8e01f',c2:'#4d7a06',c3:'#12181d',shorts:'#2f4a06',socks:'#b8e01f',collar:'crew',sponsor:''};

const PATTERNS = [['plain','Plain'],['stripes','Stripes'],['hoops','Hoops'],['pin','Pinstripe'],['halves','Halves'],['sash','Sash'],['chevron','Chevron'],['gradient','Fade'],
 ['dhaka','Dhaka weave'],['himal','Himal'],['pennant','Flag pennant'],['mithila','Mithila'],['lotus','Lotus'],['waves','River'],['prayer','Prayer flags'],['mandala','Mandala']];
const SWATCHES = ['#d3122f','#7c0a1c','#f0640f','#f6b60a','#ffe45c','#b8e01f','#0c7a43','#063f2c','#12b5ae','#2b9be0','#123a8f','#0b1f4d','#7d2ae8','#c4176c','#f49ac1','#6b1d0a','#b98a56','#f7efe2','#ffffff','#9aa4ad','#4a535b','#12181d'];
const SPONSORS = ['','हाम्रो मोमो','इलाम चिया','सगरमाथा','फेवाताल','शान्ति','रारा ताल','NAMASTE','BHAKUNDO'];

/* Formation spots: [role, forward -1..1, across -1..1] */
const FORMS = {
 '4-3-3':[['GK',-.96,0],['LB',-.58,-.72],['CB',-.7,-.24],['CB',-.7,.24],['RB',-.58,.72],['CM',-.16,-.4],['DM',-.32,0],['CM',-.16,.4],['LW',.32,-.72],['ST',.44,0],['RW',.32,.72]],
 '4-4-2':[['GK',-.96,0],['LB',-.58,-.72],['CB',-.7,-.24],['CB',-.7,.24],['RB',-.58,.72],['LM',-.05,-.74],['CM',-.24,-.2],['CM',-.14,.22],['RM',-.05,.74],['ST',.42,-.2],['ST',.38,.22]],
 '3-5-2':[['GK',-.96,0],['CB',-.66,-.4],['CB',-.72,0],['CB',-.66,.4],['LM',-.12,-.8],['CM',-.2,-.32],['DM',-.34,0],['CM',-.2,.32],['RM',-.12,.8],['ST',.42,-.2],['ST',.38,.22]],
 '5-3-2':[['GK',-.96,0],['LB',-.55,-.8],['CB',-.7,-.36],['CB',-.74,0],['CB',-.7,.36],['RB',-.55,.8],['CM',-.16,-.4],['DM',-.3,0],['CM',-.16,.4],['ST',.42,-.2],['ST',.38,.22]],
};

/* Squads. Each line: name | hair | hair colour | beard | extra | skin 0-6 */
const HAIR = [['crop','Crop'],['fade','High fade'],['quiff','Quiff'],['curly','Curls'],['mop','Mop'],['long','Long'],['bun','Top knot'],['mohawk','Mohawk'],['side','Side part'],['buzz','Buzz cut'],['bald','Bald'],['topi','Dhaka topi']];
const BEARD = [['none','Clean'],['stubble','Stubble'],['mous','Moustache'],['goatee','Goatee'],['full','Full beard'],['chin','Chin strap']];
const EXTRA = [['none','None'],['band','Headband'],['tika','Red tika'],['paint','Flag paint'],['stud','Ear stud']];
const SKIN = ['#f1c9a5','#e6b48a','#d9a173','#c68a5c','#ad7147','#8d5735','#6d4127'];
const HAIRC = ['#15110f','#2b1c14','#4a2c1a','#7b4a22','#c08a3e','#e4d2a4','#8d8f94','#b3201f'];
const SQUADS = {
 koshi:`Nabin Khaling|buzz|0|stubble|none|2
Prasun Dewan|crop|0|none|none|2
Yakten Subba|fade|0|goatee|none|3
Sagun Kulung|side|1|none|none|1
Milan Dhimal|curly|0|none|none|4
Roshan Thulung|mop|0|none|band|2
Aakar Limboo|quiff|3|none|none|1
Sandip Bantawa|crop|0|mous|none|3
Pravesh Sunuwar|mohawk|0|none|stud|2
Hangpal Yonghang|long|0|none|band|2
Darpan Karki|fade|1|full|none|3`,
 madhesh:`Shambhu Mandal|side|0|mous|none|5
Ritesh Yadab|crop|0|stubble|none|4
Dilip Mahato|fade|0|full|none|5
Kundan Jha|side|1|none|tika|3
Aftab Ansari|quiff|0|goatee|none|4
Raushan Sah|curly|0|none|none|5
Vivek Thakur|fade|0|chin|none|4
Manoj Paswan|buzz|0|stubble|none|6
Suraj Mishra|mop|1|none|none|4
Chandan Raut|mohawk|4|none|stud|5
Abhinav Karna|long|0|full|band|4`,
 bagmati:`Sulav Lamichhane|crop|1|full|none|2
Pasang Moktan|fade|0|none|none|2
Asim Maharjan|side|0|stubble|none|1
Rujan Shakya|quiff|0|none|none|1
Kebin Tuladhar|mop|2|none|none|1
Subodh Adhikari|crop|0|goatee|none|3
Norbu Hyolmo|bun|0|chin|none|2
Aayam Dahal|curly|1|none|none|2
Rabin Syangtan|mohawk|7|none|paint|3
Aviral Basnyat|quiff|3|stubble|stud|1
Jenish Ghising|fade|0|none|band|3`,
 gandaki:`Bijay Pun|buzz|0|mous|none|3
Amrit Ghale|crop|0|none|none|2
Suresh Lamsal|bald|0|full|none|3
Kushal Baral|side|1|stubble|none|2
Tenjin Thakali|quiff|0|none|none|1
Lokesh Paudyal|curly|0|goatee|none|2
Riwaj Tamu|fade|4|none|stud|2
Dipson Kunwor|crop|0|none|tika|3
Samir Chhantyal|long|2|none|band|2
Prajwol Ale|mohawk|0|chin|none|3
Himal Rana|bun|0|full|none|2`,
 lumbini:`Gokarna Kasaudhan|side|6|mous|none|4
Bipin Tharu|crop|0|none|none|4
Hemraj Kurmi|fade|0|stubble|none|5
Sanjiv Panthi|quiff|1|none|none|2
Anup Chaudhari|curly|0|none|band|5
Nischal Gyawali|side|0|goatee|none|2
Farhan Khan|fade|0|full|none|3
Tilak Oli|crop|1|stubble|none|3
Kismat Dangaura|mop|0|none|none|4
Arpan Gautam|bun|1|none|stud|2
Siddhant Bhusal|mohawk|0|chin|paint|3`,
 karnali:`Jaya Rokaya|bald|0|full|none|3
Dhan Budhathoki|crop|0|stubble|none|3
Tashi Karmarong|long|0|none|none|2
Nanda Shahi|fade|0|mous|none|3
Kalu Jaisi|buzz|0|none|none|4
Birkha Buda|side|0|goatee|none|3
Lal Hamal|quiff|1|none|none|2
Prem Neupani|curly|0|stubble|tika|3
Sher Mahatara|mop|0|none|band|4
Karma Aidi|bun|0|chin|none|2
Rato Malla|mohawk|7|none|none|3`,
 sudurpashchim:`Ganesh Bohora|crop|0|mous|none|3
Navaraj Dhami|fade|0|stubble|none|2
Tek Saud|side|0|none|none|3
Lokraj Bhatt|buzz|0|full|none|2
Pushkar Joshi|quiff|1|none|tika|1
Harka Thagunna|curly|0|none|none|3
Dambar Kathayat|crop|2|goatee|none|3
Mahesh Rawal|mop|0|none|none|2
Chakra Badu|long|0|full|band|3
Yagya Awasthi|fade|4|none|stud|2
Khem Ayer|topi|0|mous|none|3`,
};
const NUMS=[1,3,4,5,2,8,6,10,11,9,7];
function rng(s){let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;return(h>>>0)/4294967296}}
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, club=id=>CLUBS.find(c=>c.id===id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

function baseSquad(id){
  const c=club(id),spots=FORMS[c.form];
  return SQUADS[id].split('\n').map((l,i)=>{
    const [name,hair,hc,beard,extra,skin]=l.split('|'),r=rng(id+name),role=spots[i][0],b=54+c.stars*5;
    const att=/ST|LW|RW/.test(role),def=/B$|DM/.test(role),v=k=>Math.round(clamp(b+k+(r()-.5)*14,45,97));
    return {name,num:NUMS[i],hair,hc:+hc,beard,extra,skin:+skin,
      // face shape: each is about -1..1 and drives both the head mesh and the painted face
      f:{w:r()*2-1,jaw:r()*2-1,nose:r()*2-1,eye:r()*2-1,brow:r()*2-1,mouth:r()*2-1,age:r(),tall:r()*2-1},
      boots:['#ffffff','#d6ff2e','#ff3d6e','#12181d','#27c4ff','#ff8a00'][r()*6|0],
      pac:v(att?7:0),sho:v(att?9:def?-10:0),pas:v(/M/.test(role)?9:0),def:v(def?10:att?-14:0),gk:role==='GK'?v(8):20};
  });
}
/* Saved on this device only */
const SAVE_KEY='bhakundo.v1';
let S={club:'bagmati',kits:{},squads:{},forms:{},len:4,level:0,sound:true,music:true,quality:'auto',league:null,record:{w:0,d:0,l:0,gf:0}};
try{const t=JSON.parse(localStorage.getItem(SAVE_KEY));if(t&&club(t.club))S=Object.assign(S,t)}catch(e){}
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(S))}catch(e){}}
const kitOf=(id,which)=>which==='gk'?(S.kits[id]?.gk||KEEPER_KIT):(S.kits[id]?.[which]||club(id)[which]);
const _sq={};
const squad=id=>S.squads[id]||(_sq[id]??=baseSquad(id));
/* one captain for each club: the player's choice, otherwise the striker */
const capOf=id=>S.caps?.[id]??9;
const formOf=id=>S.forms[id]||club(id).form;
const rating=p=>Math.round(p.gk>40?p.gk:Math.max((p.sho*2+p.pac+p.pas)/4,(p.def*2+p.pac+p.pas)/4,(p.pas*2+p.sho+p.def)/4));
const teamRating=id=>Math.round(squad(id).reduce((a,p)=>a+rating(p),0)/11);
