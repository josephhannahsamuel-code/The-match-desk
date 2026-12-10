// Change this passcode. NOTE: front-end only, not real security.
window.MD_CONFIG = { passcode: "matchdesk", storageKey: "matchdesk-v1" };

window.MD_SEED = {
  students: [
    {id:"s1",name:"Amara Okafor",pref:"Amara",age:21,gender:"Female",dept:"Law",level:"300",intention:"Serious relationship",ageMin:21,ageMax:26,qualities:"Kind, ambitious, loves long talks and good food.",about:"Debate club president. Introverted until I know you, then very chatty.",dealbreakers:"Dishonesty, smoking",extra:"Free on weekends.",created:"2026-11-28",status:"Pending"},
    {id:"s2",name:"Tobi Adeyemi",pref:"Tobi",age:23,gender:"Male",dept:"Computer Science",level:"400",intention:"Serious relationship",ageMin:20,ageMax:25,qualities:"Curious, funny, close to family.",about:"Builds apps, plays football on Sundays, makes great jollof.",dealbreakers:"Rudeness to service staff",extra:"",created:"2026-11-29",status:"Pending"},
    {id:"s3",name:"Zainab Bello",pref:"Zee",age:20,gender:"Female",dept:"Medicine",level:"200",intention:"Getting to know people",ageMin:20,ageMax:24,qualities:"Calm, thoughtful, faith-minded.",about:"Bookworm, amateur baker, always has a snack.",dealbreakers:"Heavy drinking",extra:"Prefers a slow start.",created:"2026-12-01",status:"Pending"},
    {id:"s4",name:"David Mensah",pref:"Dave",age:22,gender:"Male",dept:"Architecture",level:"300",intention:"Getting to know people",ageMin:19,ageMax:24,qualities:"Creative, adventurous, easygoing.",about:"Sketches everything. Will take you on a campus golden-hour walk.",dealbreakers:"Constant negativity",extra:"",created:"2026-12-02",status:"Pending"},
    {id:"s5",name:"Chiamaka Eze",pref:"Chi",age:22,gender:"Female",dept:"Computer Science",level:"400",intention:"Serious relationship",ageMin:22,ageMax:27,qualities:"Driven, humble, a good listener.",about:"Hackathon addict, plant mom, gym in the mornings.",dealbreakers:"Infidelity, laziness",extra:"",created:"2026-12-03",status:"Matched"},
    {id:"s6",name:"Ibrahim Sule",pref:"Ibra",age:24,gender:"Male",dept:"Law",level:"500",intention:"Marriage-minded",ageMin:21,ageMax:27,qualities:"Respectful, family-oriented, intentional.",about:"Moot court regular. Quiet, loyal, loves a good documentary.",dealbreakers:"Disrespect to elders",extra:"",created:"2026-12-04",status:"Pending"},
    {id:"s7",name:"Ngozi Obi",pref:"Ngozi",age:23,gender:"Female",dept:"Architecture",level:"400",intention:"Marriage-minded",ageMin:23,ageMax:28,qualities:"Grounded, stylish, has a sense of humour.",about:"Design nerd who thrifts and cooks Sunday dinners.",dealbreakers:"Flakiness",extra:"",created:"2026-12-05",status:"Pending"},
    {id:"s8",name:"Femi Balogun",pref:"Femi",age:21,gender:"Male",dept:"Medicine",level:"300",intention:"Serious relationship",ageMin:19,ageMax:23,qualities:"Warm, driven, loves music.",about:"Plays the keys at fellowship. Future surgeon, current coffee addict.",dealbreakers:"Gossip",extra:"",created:"2026-12-06",status:"Matched"}
  ],
  matches: [
    {id:"m1",a:"s5",b:"s2",status:"Chatting",note:"Both love building things. First coffee set for Friday.",created:"2026-12-07"},
    {id:"m2",a:"s8",b:"s3",status:"Introduced",note:"Introduced via WhatsApp group.",created:"2026-12-08"}
  ]
};
