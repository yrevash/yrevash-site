// Look of each part of the line. Colours are linear-ish light values.
const z=(o)=>o;
export const LOOK={
 gold:z({sky:'gold',yaw:.035,eS:1.15,tint:[1.12,.98,.80],sunAz:23,sunEl:17,sunC:[1,.66,.32],sunI:7.2,amb:.85,fog:[.40,.31,.22],glow:[1.0,.56,.19],fD:.0036,fH:.012,exp:1.0,gain:[1.05,1,.93],lift:[0,.0,.02],sat:1.32,con:1.28,wet:0,rain:0,night:0,ray:.30,bloom:.16,sunK:1}),
 cloudy:z({sky:'alto',yaw:.10,eS:.85,tint:[1,.97,.92],sunAz:26,sunEl:24,sunC:[1,.80,.58],sunI:4.2,amb:.95,fog:[.42,.42,.41],glow:[.5,.37,.22],fD:.0036,fH:.010,exp:1.0,gain:[1,1,1],lift:[0,0,0],sat:1.25,con:1.25,wet:.15,rain:0,night:0,ray:.16,bloom:.14,sunK:.6}),
 rain:z({sky:'rain',yaw:.03,eS:.42,tint:[.82,.92,1.0],sunAz:15,sunEl:55,sunC:[.75,.85,1],sunI:.9,amb:1.0,fog:[.165,.195,.215],glow:[.10,.11,.12],fD:.0075,fH:.004,exp:1.25,gain:[.96,1,1.04],lift:[0,.01,.02],sat:1.15,con:1.25,wet:1,rain:1,night:.35,ray:0,bloom:.25,sunK:0}),
 sunset:z({sky:'sunset',yaw:.115,eS:1.0,tint:[1.12,.90,.84],sunAz:21,sunEl:11,sunC:[1,.48,.20],sunI:6.4,amb:.75,fog:[.27,.17,.14],glow:[1.2,.46,.14],fD:.0040,fH:.010,exp:1.02,gain:[1.02,1,.99],lift:[.01,.01,.03],sat:1.22,con:1.28,wet:.75,rain:0,night:.3,ray:.32,bloom:.2,sunK:1}),
 blue:z({sky:'dusk',yaw:.05,eS:.34,tint:[.72,.80,1.25],sunAz:-28,sunEl:38,sunC:[.45,.58,1],sunI:.75,amb:1.0,fog:[.085,.095,.17],glow:[.24,.10,.10],fD:.0062,fH:.008,exp:1.5,gain:[1,.98,1.08],lift:[.01,.01,.05],sat:1.3,con:1.25,wet:.6,rain:0,night:1,ray:0,bloom:.4,sunK:0}),
 night:z({sky:'dusk',yaw:.05,eS:.085,tint:[.55,.72,1.3],sunAz:-30,sunEl:42,sunC:[.5,.64,1],sunI:.55,amb:.9,fog:[.022,.028,.055],glow:[.02,.02,.03],fD:.0055,fH:.006,exp:1.9,gain:[1.02,.98,1.06],lift:[.01,.01,.06],sat:1.3,con:1.25,wet:.55,rain:0,night:1,ray:0,bloom:.45,sunK:0,star:1}),
 shed:z({sky:'dusk',yaw:.05,eS:.62,tint:[1.25,1.0,.75],sunAz:-20,sunEl:62,sunC:[1,.86,.66],sunI:1.5,amb:1.5,fog:[.10,.085,.065],glow:[.02,.02,.02],fD:.0035,fH:.0,exp:1.35,gain:[1.03,1,.96],lift:[.01,.01,.02],sat:1.2,con:1.2,wet:0,rain:0,night:1,ray:0,bloom:.3,sunK:0}),
};
export const STATIONS=[ // name, Marathi, Hindi, look, set
 ['Borivali','बोरीवली','बोरीवली','gold','old'],['Kandivali','कांदिवली','कांदिवली','gold','old'],['Malad','मालाड','मालाड','gold','old'],['Goregaon','गोरेगाव','गोरेगांव','gold','old'],
 ['Ram Mandir','राम मंदिर','राम मंदिर','cloudy','new'],['Jogeshwari','जोगेश्वरी','जोगेश्वरी','cloudy','shack'],['Andheri','अंधेरी','अंधेरी','cloudy','new'],['Vile Parle','विले पार्ले','विले पार्ले','cloudy','old'],
 ['Santacruz','सांताक्रूझ','सांताक्रुज','rain','old'],['Khar Road','खार रोड','खार रोड','rain','old'],['Bandra','वांद्रे','बांद्रा','rain','shack'],['Mahim','माहीम','माहिम','rain','old'],
 ['Matunga Road','माटुंगा रोड','माटुंगा रोड','sunset','old'],['Dadar','दादर','दादर','sunset','old'],['Prabhadevi','प्रभादेवी','प्रभादेवी','blue','mill'],['Lower Parel','लोअर परळ','लोअर परेल','blue','mill'],
 ['Mahalaxmi','महालक्ष्मी','महालक्ष्मी','blue','mill'],['Mumbai Central','मुंबई सेंट्रल','मुंबई सेंट्रल','night','new'],['Grant Road','ग्रँट रोड','ग्रांट रोड','night','old'],['Charni Road','चर्नी रोड','चर्नी रोड','night','sea'],
 ['Marine Lines','मरीन लाईन्स','मरीन लाइंस','night','sea'],['Churchgate','चर्चगेट','चर्चगेट','night','end']];
