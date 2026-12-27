// Conversations. Words type out, the mouth moves only while they do, and the body follows what is being said.
// Quiet lines stay small. One clear pose lands on the big ones. The trainer listens and reacts.
// With reduced motion on, nothing here moves and the whole line shows at once.

// Where each painted eye and mouth sits, in parts of the character's height.
// eye: center x, center y, half width, half height. mouth: line height, half width, how far the corners rise.
// box and patch: a small picture of this person's bare skin that covers the resting mouth. Clear parts are whiskers, which stay in front.
// lip: colour and thickness. grin: the resting art shows teeth, so this person never quite closes up between words.
// Trainers only listen, so they have no mouth here. art/faces/README.md says how these are made.
const faces={
 mentor:{eye:[.0418,.8425,.0215,.0170],skin:[.80,.52,.34],
  mouth:[.7722,.0385,.0062],box:[0.7715,0.05,0.015],lip:[.66,.365,.25,.0046],
  patch:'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'},
 Nia:{eye:[.0415,.7805,.0235,.0155],skin:[.747,.467,.337],
  mouth:[.7263,.029,.0075],box:[0.7262,0.043,0.0175],lip:[.7,.36,.28,.0034],
  patch:'iVBORw0KGgoAAAANSUhEUgAAABgAAAAMCAYAAAB4MH11AAABBElEQVQ4y51U223DMAzkqdqxo2SNztIN+teBAgRBAl9JUZQUh0baEtaTIo9P4+v0TimQ7a0IABH9bKItNtN3dlcGj85vPJOBi7VbHZsuGwU6SuOMB5PGufFgywQNfjcIoXiy/YGOKij+MCGH5Yo25OdplQ2PYjWA0q1QEGKxPeSIxK3lgonrdMOoumsPbAfEs8xOP+Uolosx4QFbiJAqOqJ9QFImo1jYPaD8TvuRvj0aZqZri31uz9+AsHo2o1K9DPlYIeR/YZ4Aqyfd02eeMer7gfgiGweA5gG17aC9QPb6ZaYmV8YX8bK5fHx+y/lyHb8BILpw3efGY21ZYOlsH7f7TX4AeR5K8/G2D9QAAAAASUVORK5CYII='},
 Seller:{eye:[.04,.8265,.02,.0105],skin:[.939,.686,.553],
  mouth:[.7649,.035,.0084],box:[0.7655,0.046,0.0155],lip:[.93,.47,.42,.0032],
  patch:'iVBORw0KGgoAAAANSUhEUgAAABgAAAAMCAYAAAB4MH11AAABRklEQVQ4y41TW3LDIAzcxaT5yfTqPUuPltZfdYIqCTAPO53aI8MIaXclYa6fHyIp4XH/Bt9v4OUCMAAQIJkl4Pl0YyDsVS+4LMASIEFN4wlLSZDHhu3+hetNsZYIPSHStkEWA7UgKYb2aAwMkAamewU1n4fohyVHyhpU5M+62gGiUZuacH1zdVmeDOCm3P1SyGzrC0tQESQeAMYl5+g+WolwR1a153Tis7M7G8BxSGCMWaySREcISkDtn4OwYDBXIkfSnYAYSH0+wbpON8MtBGqpDIod2hn4WFrHKFl9rcJmtFdgtybUJpcEqer+UQW6lrGt9kbUVtQAGeOHQWIGm/e9m37jovw1sIpbBQheA9f2TC2MbULygkimlh3bRJ7crLKNLfEERNr82jxGhWR/myYFIqWCCsABbWDyk3nYOzg7gvbT2fILYAJsBWnNjEIAAAAASUVORK5CYII='},
 Apprentice:{eye:[.0415,.7735,.0215,.017],skin:[.98,.725,.55],
  mouth:[.7217,.032,.0083],box:[0.7218,0.049,0.0135],lip:[.9,.6,.46,.0012],
  patch:'iVBORw0KGgoAAAANSUhEUgAAABgAAAAMCAYAAAB4MH11AAABK0lEQVQ4y31TMXLEIAzcxbw7dV6SNnlCyhTp06S4Kk2qtDdnNgjbIA58msFgkFa7QvD69iwsCxAjsASANgjZAAElIK3AanMCkxBsOwQoLsXf1nmBEmH+0ua/roh2SIuopg04f5uxJGUeyFiW3P7rqQGWENWogpmIaHRUsm+JjyQHo7ppDh64zI5Y8Wv+ZaIlKOwOvnJBXsGhwp2wV93ZkSxbPNgPzmqA28wh32Dq1/YbyTPvezTtrJ1Kcp5ErSIBD5R2TMmmxJefowQ5CZF735zrNsBJ2YbSqfagZxpS7lvOJHTB7Jlzfi+aEAyf3z+PS0+eALJr3QF85xqeXt5xvd2aUGl2Aa5N79e9i88QcmnD5fcPrx9feSN1FaqvtQ5318T4+Ng/OtOUkvAP/4p3CPXC+YMAAAAASUVORK5CYII='},
 Astronomer:{eye:[.041,.814,.021,.0125],skin:[.767,.529,.39],
  mouth:[.7491,.034,.0095],box:[0.75,0.047,0.0155],lip:[.74,.42,.32,.0022],
  patch:'iVBORw0KGgoAAAANSUhEUgAAABgAAAAMCAYAAAB4MH11AAABGElEQVQ4y4VUAXLDIAyTCLl9dY/Z8/qZ9lY0m0DiENJxRw9sS7ZjUT5+vqVlgQgItA2QdvElu6lA7zf0fGF5/boTZV3ArxWOI5PZUsU5g2NoOxkXS0F2gO8twI7oS203WzKSNW93O7uLak4vhOzhW6GeOAlZlVwn6gqIebwaJ+0xaStq9zNi2FyqibJ4VB5oA3lzegI2A3uCoyjeQPNoOC2GA4OB0fZ5ZYG4j+T5GMN6B5+SEG3IGIFdEUO1GuLuOgnDzjPy/de+uRTIOSmEkwlUXJ9BVMMl9FDEKOApMY7KuyvPvx2Hfnk7+37TKO8+5Ks8eWXR/zpwBWsgY1WR/RXsimhEbAPU3oM3PXspUb6qSUp4/f6E/wBBv2FK3MCdtgAAAABJRU5ErkJggg=='},
 Attendant:{eye:[.0395,.836,.0215,.015],skin:[.976,.694,.565],
  mouth:[.7805,.03,.0098],box:[0.7835,0.043,0.015],lip:[.95,.56,.46,.0018],
  patch:'iVBORw0KGgoAAAANSUhEUgAAABgAAAAMCAYAAAB4MH11AAABdElEQVQ4y3VTa3rDIAyTgTTt/153d9n9eoF2oWg2YAJ75KsDNFiSjZDj84MSNzAljQDEBGwaMYCvF/h4APmNQ+fb9QqIID+fiNsG2S8I9ztw2YFSgCND3hmwyLrOGQkhggoG/bWHuuENatgG7FcwfCFG3afg9sTbTV9RgS+gkoscI5diGgyPVWSqqoMl9qDtYw+dpwjhpnsKxqNEEkIjsX2mXro4e/fvSmcVhJrQoqtwEltrhbpLSTppJ7A8MQLTpP+Li7NROEgaARzcNUxK7SwMsKwVOIknmlqBL6W2nIjaIglrUu9zG1v7xBQZWK1KOsZE0nPYxE/5VvwCKP51mtYejOVSxTz6MY8yWMdEV+Sgc6L8gv2bBDjPhxjgo4JzKSvRPypXyfwx7/lkM+GqCCt4DXVLdxgnGc1tPC19sizLJItzvIIGXA942DichfQ2iDqLfg+8MVy9mLjoav5tF2lySfX7bAIOR9mtrxe1OG4ZaIXAN80amRp+P7FPAAAAAElFTkSuQmCC'},
 Noelle:{eye:[.036,.8155,.0195,.0133],skin:[.741,.461,.337],
  mouth:[.7635,.031,.008],box:[0.7625,0.047,0.0215],lip:[.66,.24,.22,.0036],grin:true,
  patch:'iVBORw0KGgoAAAANSUhEUgAAABgAAAAMCAYAAAB4MH11AAABqElEQVQ4y3VU7VLjMAxcyQ49vuY+Hu0egvflOfjDMAO0XGzdSpbTForTRLYj7UrypvL48Nf6rqDxXpeKXoAGwdo7Doc92trw9PyCP3e3+HlzzTeC1/0eL+9v+HV/B2XMslyhqqIYUOlf/3XogSgfnPcfBF8KugrMDMQNa0YnUXTp+E2gQoCP1oJAi+L+9gYQibUHMQT8MTmOIihXha+FhLsKcx8uzC93dE8+lHtF6bgkUPjQkKxCaWM3fMc1SAKrAup+rWqyM3skOOce6Bl4tmIBE2PuDz4Z8yTpOXd3r95YSe0EsCjxpIJAGtlpBJwTbPMgGLszhy7p41adIMua9/aWTCNTgoyyvjDIXEjG5phYHl5bBtuZS77d+ATfDbkAvO13I4HLBrPvclb+RZRLwzK9zebDXEUkGGfmlx37mntbyy4jH58JPiSeFhgELkeNk58J6+h9Mp0WY58aZLPFND1EQjXZ0dZ1XSnFwi9xgJVTCVLHn8/gvOejDfF1ClfseYuPtQ8SPwNn9r8Dc0m55rMaB9dJANkyNzmSSMo6pJkZt9YR55py/w9zMug0xwuW2wAAAABJRU5ErkJggg=='},
 Nick:{eye:[0,0,0,0],skin:[.6,.38,.28],
  mouth:[.7795,.034,.005],box:[0.777,0.044,0.018],lip:[.56,.25,.18,.003],grin:true,
  patch:'iVBORw0KGgoAAAANSUhEUgAAAHAAAAAwCAYAAADJuP4nAAAK80lEQVR42s1cW6/dRhWez9mnoU1IeqMIAqUqrRAIKkXwzK8A8Sf4EbzzC3hBQqqQeEdQCVC5CLVFggoKoW3aImhLQnvSQO4n5+y9WONZY48997E3Yp+sbNvbHs/MN9+6zdj47re+rqDMB7IFe8D5BA4FPlTwU/gcZI4NdYS7j+lvzg5WagGttD3sy39F9yHKlreBd6i16ZmPLYQwVAWZU9UMGPNPdSwHvMmiHuADG/4+ZrnPcsKyi7dEnVLm/I/J/hHLVq7f2mvTI3GFfigpnaiIGhtvhC8CLlw7hNAIVHJ2P/TgoK/jad4+y99P8OEnefvLvP1plsdYzrDcYPmI5QOWO4khcc6U0Ys++CHLTZYrLO+zvMdyleWQ5XYpqG6rY9vzKxBgYYU+8wGcXMYsAdoIVncR5H+yRWiGnNYdzDuf4e8vsTzF8in+WQN2QUA7a1jYs9H204633A4PfTppcyf7OxHN3HtkBsK/WC6xvMbyDwH5UAbIPduvMMPvSNhLJf0N5+L02VSo1jEFcG5ncnjBdHjno0IHTjWtWrP3PRAVdo5PeFCUoy7nsyyfY/kCH7go+48J++x9AGeszJh9SsquGVq27g+wPMTyqNThq6Je74hc1+zkkq7T2A79+1ssb7C8y/IfYe1dEd3uA77mgMZBooTVuiVMwUEFZfQl2X+eod+Magyd7gQYBugRrjv3ljSApPNOC0M+zvI4y+dZPjnTwAdy7EAq+4E0SJez5ROeVoZdF0SlWeY9ClPuacsSFDg1q9rpsaiNyBk59iTLcwFf476oYM3Of8v3FS7gVf7xTd7+ivTRTRkEx9If9+TcuwL8NRnkWynTAbz3ZLZk62aM+862eMP7Z9GDQU+z6vwio/QMH3+W5WGxC/+UAjdiO87ztZ+Q0fqwsAlOs4RRg7eiQSOpHAlAE+YiZipLAMLqij1WECIm6CFR+ZYkuq++KaCdl/6xqnrH590n0xd3ARwzCa9LP5/IID/kO93ikrTq3jJ8upy/M453+bpH+LcTNnDvGFuNe7oC3+FCtMp4isFjlQWtsjSwcEaFtbyd0xik+gzWSgTVmqr3QkP7SIUgK3Iy77y4GqgT4M5HXLszM4ujVelFjC4d9ze438mq3GM+4QbLMRfCgwVbpsZlxurnXPBPNVDfFj3dUc/WSa+c6gWNzgycqlM9cKmQIl3W/sFbK1owY037ceSGOvPPI4beZIfmBbZ4X+PrvrERleZoQJqGx1jqhUpTXO+DGsFD7hrsHb4UMKWgBUMNYBpWyT6AaVDbu3Ed+ys4x3JxI578YB17zQd/pC+zMlahkXcRljBxZfBCAORAaQEtHlWhd0wxeI1mX4OGETz5Rk/djd7oLEmAiI/erqSQaMY64OH/SHE2q1FfzQgbMeQOMQQLvSgD4qYb0C0fw1ioUhHRo6gCE3uxeiUsbFWjJRmbCfvmxwQ0VzaGdY6SpXQgj4KcD4qAdbeo4D4oZqxaM3e7D7tIZeDCDf0GljnSJ7Ph8I7iFUchYqC6PkEhm1rAQ02eEQtVX2FGGDafX8VWR41ims7YoIM7zxFsJWqqCLV+2KBaGF4xOdIASh5kLFKr4z58F3x052ljbJ+EIZhNZSRd/ylSiAX01Bas14KHRvUY69xaFuYnyWpV7nRulsKDYrcxhpGEpjRmPSlCIwpZJkpmvHOMXgJeK3AlHZpjXcqnrhkAfrnO/IyrRF0MeszUtpu6oJgmhWJT81CFUZl/MB+MhwFuBi+d+MveoyZNWqPaEbOQMt+Cknwh51M3Q7qLIuNhniFwwaicuw7WifbgvKB9orScdVg3DgSC9wrXd7B3h52PSEEOS4Um5dDmnCDMzBomBrzrNUhZpF+wQIMDvmcZ8sftJOgsEtATDW9swkPE2MXpcBiZiIK0/PqzC/uJAevSZ1ieD0Xeg5h6n9HLT/i6V7va1ibn5YDF8XIJ67ByAI+UTRJBJl1fZDZQyl0EctHe+XfY1bm0SaNFMxuVHl8ImdAFMdySa1XRgiHsJWWWr1zGY0XGBpof9Nqd17t+0pYqugHtNF2yRAKLbBk8QWFqrmWVXpx1BSlBoGBVXz/RrpdsvMcA0lFprJQ6BzXqtgK8ehWKgLSoz7p6o3KgB/sLSKpU51e9bub3LDc6WWxTz7g9LTvMARtOcrt/KitqT8xrXsCDwvnM0RvVi6Be1kB2rD4vZ9ZSNjkMKGRz6TaioLU7LdgHiKjMNmW1mVegNnhv8e4llp1m4C+FkiuxsHxuCdWqKQ3a2sxr0RLFnTixj4irdr/yerHTH1W/LNGsMntpVKO0n6mziiUUiITLIeDKLV2eefWDqT4DVG9PgoNVryP9tTJrS3sAX2f5a06NLqlMS2DuxmEtcSCaY78y4JrjUBRMVM9iakym23mNqFJ/0csLLYA6nviFMkvFm3qESrKMGXsYAg8VHmmIjSWqFGsBtzACQ4HzAKM+f8db7yvn2YAjUaMf/i+WH5QVhSRwtbnMElWa2171EbuIbSlQwbe4Z34L5wmsTmij1eifYmq0iGGq7Hm2UKcgA14LA9HAQCwEjBbTL5m0I2Hea/0SfQHc5kKviRq9k115E6s8lj3nNgcv1rFrMlAVss4HlXyh+janMiQBv3TLB//A8q67CswCeCxq9Gpbl9AqWgWZYykgWxiIJtVJkYFD9YswMuktTKaceu/zZ8o8NKPmAOoh9I7EF9tw9WLzRXEFS1XAIQiYqmBfTeyXUp3NTytHnn9XCPQHSoz04IXrSy9L9uUkBKCS59te5FNvL3FaoiBSHkS4k7vuBC1mT3Y2guUFx6F7IAUeRe8zfVKT0txEIn0TXhrPj5T1uc+rsSdUbYT/K/PUKRVqdIqONHK3KD0tE3q7RJARsw6ftzsqswNZL3R2Xir2JBUfsZTQT6E6In4nnSn7MyR4jwFog8RXpjSNdD1yHikNC9toYvDjGQdUqDh4NiIhXsJ79PWS6rPwAS0KfFPNpCeisw7KeZz7UB4Qnfw+n5HXXuiLfPOPaKbNUVAZew1VNAqoAGvBDETY8xyvRoz9KDF8Y6up5p046aDd1kCHD1fkeXxv5nY+I781kX7/4P4T8cFH3nRyUPcHl5XSZPTnnIuSJ25R4SMjtr5reEKEKnxuCgxS8loMhbIJRAQX7+oI4Tccp/0tZEpDa2KuSbL0dsGjsE4MSNMIiXxGUsAZyDPIV3dLktj5dBuCLPQHlth2a+ZpHLCm/VT0HMYUP4S6VjPvR/zTzVCDu0BBt7mgHyrj9ewmOR6YEZoz6DT5M40ZJKI+Q6DNwV0S++XiSBW8f0IrTAbo+Ldz2jgxJZHYBDMPe9ZiHRH8eMTCtzNdBIe3NYgs11PzWUDIA50yjmh8RQNNH7tIAFfOtpYZ+PLENzwvERM1a9q6IxGHfTtHnVLE/nnzDfJ0tPzAqhMv8Pf3YV73EmxIF0nIHbO8wPIy13w7tQzI56Xs+zb6hphRqWVLNDTK7aCun5j0X4HRujyiBmSVBRPRxYVGbQrz1FTL9EcpEv8hpsHgbr7N39+bOy+pMGLOwiu97jXTTRQztKFVWIQpE3fOS8d2zuumOuddWUF1inVUZqka9e4NH8QxgjKgbe3AtIPVMo9SGTTMXFxvKkJrvh+YzIuZ90MZgJPTtPfzE5bnTXgB5z0+gUU48F5a6amPnWUlOaMTGG3ALCuyz3f1BDMzs9DBH6s0vLHIArezanQeOs2TB4jEePDoeCR273mxgcnPfwGXM3HgVEAzgQAAAABJRU5ErkJggg=='},
 Holly:{eye:[.0455,.786,.0235,.02],skin:[.986,.784,.665],
  mouth:[.7265,.029,.007],box:[0.7225,0.044,0.0185],lip:[.95,.55,.49,.0018],grin:true,
  patch:'iVBORw0KGgoAAAANSUhEUgAAABgAAAAMCAYAAAB4MH11AAABGElEQVQ4y41UC3bDIAyTXLLd/wI9R6+2LcGz+RVIaOs8B8KzJVtA+Pe4K7834Mt8C1AScIe7ghqBeED3AzjM3W430FzNQbGoHA21eI/93QH3nx0BQQBhjogGJoKcoSnBn/zNBJzM5loALclSWeYW7WOKNd/ECLySCqraAmsHGakQYJprez1za6pjWj1GIBisVqAVuQnQhl5C0/RJ0lvpIrjm7KurVXFO6BmGioahBacujAC1mFoIS8Wnovjyc2BpnQpk1Paq1QmMK/ALieh78KlxtaDTmnYHgm8Ilrq/IJr23G5JPHXPdhK5VuxKunnZsAVRRwWI5T6wYz/HcxjT27BDvr1MOz6ed76RiN3Jq/cH5fbnv4IeEf+qn2nCdWDI0QAAAABJRU5ErkJggg=='},
 Otto:{eye:[.053,.824,.0265,.0235],skin:[.83,.57,.42],
  mouth:[.743,.024,.003],box:[0.744,0.037,0.0165],lip:[.77,.42,.33,.0018],grin:true,
  patch:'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'},
 hanaStride:{eye:[.0425,.82,.0215,.0145],skin:[.951,.71,.584]},
 kaiStride:{eye:[.0405,.792,.021,.0147],skin:[.663,.433,.318]},
 leoStride:{eye:[.0405,.8015,.022,.014],skin:[.876,.627,.463]},
 mayaStride:{eye:[.036,.798,.02,.0143],skin:[.835,.549,.416]},
 soraStride:{eye:[.0395,.8043,.0205,.0135],skin:[.969,.784,.671]},
 zuriStride:{eye:[.044,.852,.0235,.0165],skin:[.71,.461,.343]}
};
if(typeof studioAssets==='object')for(const id in faces)if(studioAssets[id])studioAssets[id].face=faces[id];
// Two blinks in every nine seconds, at a different moment for each person.
function blinkAt(t,seed){
 const u=((t+seed*3.7)%8.7+8.7)%8.7,near=Math.min(Math.abs(u-3.15),Math.abs(u-7.03));
 return Math.max(0,1-near/.1)
}
// Mouths are a few flat drawings that swap, about eight a second. Nothing stretches.
// Each is [width, rise of the upper lip, drop of the lower lip, height of the teeth].
const mouthShapes={
 shut:[0,0,0,0],part:[.66,.0011,.0019,.0014],small:[.62,.0015,.004,.0016],mid:[.72,.0018,.006,.0019],
 open:[.7,.0021,.0086,.0021],wide:[.86,.0018,.0044,.0027],round:[.44,.0026,.0064,0]
};
const mouthBeat=.12;
// The sound under way picks the drawing. The same one never shows twice in a row, so the mouth keeps moving.
function mouthFor(c,last,grin){
 const rest=grin?'part':'shut',k=c.toLowerCase();
 let s=/[.!?,;:]/.test(k)?rest:/[mbp]/.test(k)?rest:/[ah]/.test(k)?'open':/[ouwr]/.test(k)?'round':/[eiy]/.test(k)?'wide':/[a-z0-9]/.test(k)?'mid':'small';
 if(s===last)s=s==='mid'?'small':s==='small'?rest:s===rest?'small':'mid';
 return s
}
let mentorGreets=-1;
function mouthNow(m){
 if(still())return mouthShapes.shut;
 if(line?.model===m)return mouthShapes[line.mouth];
 // Mr. Cam says hello as players walk up.
 if(m===studioAssets.mentor&&mentorGreets>=0&&mentorGreets<1.5)return mouthShapes[['mid','wide','shut','open','small','round','part'][Math.floor(mentorGreets/mouthBeat)%7]];
 return mouthShapes.shut
}
// Called for every character drawn. Anyone without a measured face switches the painting off.
function setFace(m){
 const f=m.face;
 gl.uniform4f(u('faceEye'),...f.eye);gl.uniform3f(u('faceSkin'),...f.skin);
 if(m!==studioAssets.mentor)gl.uniform2f(u('expression'),still()?0:blinkAt(clock,f.eye[1]*40),0);
 const shape=f.skinArt?mouthNow(m):mouthShapes.shut;
 gl.uniform4f(u('mouthShape'),...shape);
 if(!shape[0])return;
 gl.uniform4f(u('faceMouth'),...f.mouth,0);gl.uniform3f(u('faceBox'),...f.box);gl.uniform4f(u('faceLip'),...f.lip);
 gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,f.skinArt);gl.activeTexture(gl.TEXTURE0)
}
// Load the skin pictures once. Until one is ready its owner simply keeps the resting mouth.
function loadFaces(){
 gl.uniform1i(u('facePatch'),3);
 for(const f of Object.values(faces))if(f.patch){
  const img=new Image();img.src='data:image/png;base64,'+f.patch;
  img.decode().then(()=>{
   const t=gl.createTexture();gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
   for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
   gl.activeTexture(gl.TEXTURE0);f.skinArt=t
  }).catch(()=>{})
 }
}
if(typeof studioAssets==='object'&&typeof gl==='object')loadFaces();
function clearFace(){gl.uniform4f(u('faceEye'),0,0,0,0);gl.uniform4f(u('mouthShape'),0,0,0,0)}

// ---- The line on screen ----
const typeSpeed=58,typeLimit=2.8;
let line=null;
const typing=()=>!!line&&!line.done;
const sentencesOf=text=>[...text.matchAll(/(?:\b(?:Mr|Mrs|Ms|Dr)\.|[^.!?])+[.!?]*[”’")]*\s*/g)].map(m=>({from:m.index,to:m.index+m[0].length,text:m[0].trim()})).filter(s=>s.text);
// What a sentence feels like. Most plain sentences get no gesture at all.
function moodOf(text,quiz){
 const s=text.toLowerCase();
 if(/^(not yet|almost|careful|wait|oops|hmm|sorry)/.test(s))return 'gentle';
 if(/^(hi|hey|hello|welcome|good (morning|day|evening)|come in)\b/.test(s))return 'greet';
 if(/\?["”’]?$/.test(s))return quiz?'think':'ask';
 if(/\b(thank|thanks|proud|friends?|together|grateful|care about|means a lot|crew|kind of you)\b/.test(s))return 'heart';
 if(/!["”’]?$/.test(s))return s.length<46?'cheer':'open';
 if(/\b(follow|find|track|look for|over there|path|bridge|north|south|east|west|behind|beside|near the|by the|outside)\b/.test(s))return 'point';
 if(/\b(maybe|wonder|think|remember|used to|once|long ago)\b/.test(s))return 'think';
 return 'plain'
}
// How big and how quick each person moves, and which hand leads.
const manners={
 mentor:{size:.85,pace:.9,hand:1,plain:'explain'},Nia:{size:1.05,pace:1.15,hand:0,plain:'explain'},
 Seller:{size:.8,pace:.85,hand:0,plain:'heart'},Apprentice:{size:1.15,pace:1.25,hand:1,plain:'open'},
 Astronomer:{size:.8,pace:.75,hand:0,plain:'think'},Attendant:{size:.75,pace:.85,hand:1,plain:'explain'},
 Noelle:{size:1,pace:1.1,hand:0,plain:'open'},Nick:{size:1.1,pace:.9,hand:1,plain:'open'},
 Holly:{size:1,pace:1.2,hand:0,plain:'explain'},Otto:{size:.95,pace:.9,hand:1,plain:'explain'}
};
const mannerOf=id=>manners[id]||{size:1,pace:1,hand:0,plain:'explain'};

function startLine(el,quiz){
 line=null;
 const p=conversationFocus?.p,box=el.querySelector?.('p');
 if(!box||typeof document.createTreeWalker!=='function')return;
 // A pump panel redraws itself on every press. Only fresh words from someone type out.
 if(still()||flowTest||!p||p.shot||p.id==='fountain')return;
 const walk=document.createTreeWalker(box,4),nodes=[];
 while(walk.nextNode())if(walk.currentNode.nodeValue.trim())nodes.push(walk.currentNode);
 const bits=[];let total=0,text='';
 for(const node of nodes){
  // Unsaid words are see-through, not missing, so the box never jumps and screen readers get the full line.
  const said=document.createElement('span'),rest=document.createElement('span'),value=node.nodeValue;
  rest.className='unsaid';rest.textContent=value;
  node.replaceWith(said,rest);
  bits.push({said,rest,value,from:total});total+=value.length;text+=value
 }
 if(!total)return;
 // A new paragraph ends a sentence even without a full stop.
 const sentences=bits.flatMap(b=>sentencesOf(b.value).map(s=>({...s,from:s.from+b.from,to:s.to+b.from})));
 let last='';
 for(const s of sentences){
  s.mood=moodOf(s.text,quiz);
  // One pose at a time: no repeats, and plain talk rests between gestures.
  if(s.mood===last)s.mood='rest';
  last=s.mood
 }
 const id=p.id==='Nia'||people.includes(p)?p.id:p===camGuide?'mentor':p===otto?'Otto':null;
 line={el,bits,text,total,sentences,id,model:id?studioAssets[id]:null,shown:0,index:-1,at:clock,cue:clock,mood:'rest',from:'rest',voice:0,mouth:'shut',mouthAt:clock,tail:.5,
  speed:Math.max(typeSpeed,total/typeLimit),done:false,doneAt:0};
 el.classList?.add('typing')
}
function finishLine(hurried=true){
 if(!typing())return;
 if(hurried)line.tail=.25;
 for(const b of line.bits){b.said.textContent=b.value;b.rest.textContent=''}
 line.shown=line.total;line.done=true;line.doneAt=clock;line.el.classList?.remove('typing');
 const s=line.sentences.length-1;if(s>line.index)cueSentence(s)
}
function cueSentence(i){
 line.index=i;const mood=line.sentences[i].mood;
 line.from=line.mood;line.mood=mood;line.cue=clock
}
function stepLine(dt){
 if(!line)return;
 if(!line.done){
  const before=line.shown;line.shown=Math.min(line.total,line.shown+dt*line.speed);
  const n=Math.floor(line.shown);
  for(const b of line.bits){
   const k=Math.max(0,Math.min(b.value.length,n-b.from));
   if(b.k!==k){b.k=k;b.said.textContent=b.value.slice(0,k);b.rest.textContent=b.value.slice(k)}
  }
  let i=line.index;while(i+1<line.sentences.length&&line.sentences[i+1].from<=n)i++;
  if(i!==line.index)cueSentence(i);
  if(line.shown>=line.total&&before<line.total)finishLine(false)
 }
 // The mouth keeps going for a moment after the last word lands, then settles into the resting art.
 const grin=!!line.model?.face?.grin,after=line.done?clock-line.doneAt:0;
 if(line.done&&after>=line.tail)line.mouth='shut';
 else if(clock-line.mouthAt>=mouthBeat){
  line.mouthAt=clock;
  line.mouth=line.done?(line.mouth==='small'?'part':'small'):mouthFor(line.text[Math.floor(line.shown)]||' ',line.mouth,grin)
 }
 // The head rides the voice a little.
 const open=mouthShapes[line.mouth][2]/.0086;line.voice+=(open-line.voice)*Math.min(1,dt*14);
 if(line.mouth==='shut'&&line.done&&line.voice<.02)line.voice=0
}

// The world still waits during a conversation. Only the people in the shot move.
let talkWait=0;
function talkFrame(dt){
 if(still())return;
 // Weak computers draw every other frame here, so words and answers stay quick.
 talkWait+=dt;if(env.low&&talkWait<.03)return;
 dt=Math.min(.1,talkWait);talkWait=0;clock+=dt;stepLine(dt);
 if(conversationFocus){view(0);render()}
}
// The first press while someone is talking shows the rest of the line. The next one answers.
function hurryLine(e){
 if(!typing()||e.code==='Tab'||/^(Shift|Alt|Control|Meta)/.test(e.code||''))return false;
 e.preventDefault?.();finishLine();return true
}

// ---- The shot ----
// Look past the trainer's shoulder at whoever is talking, close enough to see the face and hands.
// Pals and machines keep their own wider shots. Of the two shoulders, take the one with the stall or fountain behind.
function closeAngle(p,backdrop){
 if(!people.includes(p)&&p!==camGuide&&p!==otto)return undefined;
 const a=team[0],toward=Math.atan2(a.x-p.x,a.z-p.z),now=conversationFocus.angle,apart=(m,n)=>Math.abs(Math.atan2(S(m-n),C(m-n)));
 const clear=r=>!backdrop||(backdrop.x-p.x)*S(r)+(backdrop.z-p.z)*C(r)<=0;
 const solids=new Set();
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)for(const s of cells.get(cell(p.x+2*i,p.z+2*j))||[])solids.add(s);
 // Lamps, posts and crates standing between the camera and the speaker count against a view.
 const blocked=r=>{
  let sum=0;const side=(a.x-p.x)*C(r)-(a.z-p.z)*S(r)>0?1:-1;
  for(const s of solids){
   const dx=s.x-p.x,dz=s.z-p.z,front=dx*S(r)+dz*C(r),wide=(dx*C(r)-dz*S(r))*side,size=Math.max(s.r,s.w||0,s.d||0);
   if(front>.55&&front<3.6&&wide>-.75-size&&wide<.95+size)sum++
  }
  return sum
 };
 const near=[.62,.5,.8,.95].flatMap((turn,i)=>[toward-turn,toward+turn].map(r=>({r:p===otto?postView(r):r,cost:i*.3})));
 const views=near.filter(v=>clear(v.r)).map(v=>({r:v.r,cost:v.cost+blocked(v.r)+.25*apart(v.r,now)}));
 return views.sort((m,n)=>m.cost-n.cost)[0]?.r??now
}
function faceView(){
 const {p,close}=conversationFocus,a=team[0],h=p.h||1.58,floor=marketHeight(p.x,p.z),tall=width<height;
 unit=Math.min(height*.42,width*.62);
 // Step back when the trainer stands far away, so the shoulder never fills the screen.
 const reach=distance(a,p)*C(Math.atan2(a.x-p.x,a.z-p.z)-close),dist=Math.max(height*1.11/unit,reach+1.55);
 unit=height*1.11/dist;
 // The trainer's shoulder goes on one side of the picture and the speaker on the other.
 const side=(a.x-p.x)*C(close)-(a.z-p.z)*S(close)>0?1:-1,shift=side*(tall?.05:.13)*width/unit;
 Object.assign(cam,{x:p.x+shift*C(close),z:p.z-shift*S(close),c:C(close),s:S(close),up:C(.10),down:S(.10),
  focus:floor+Math.max(h,1.52)*.84-height*.235/unit,dist})
}

// ---- Bodies ----
// Arms are aimed in the character's own space: x to the side, y up, z toward the listener.
// The left list is the leading hand on its own side. mirror() makes the other one.
const mirror=v=>[-v[0],v[1],v[2]];
const poseBook={
 rest:()=>({}),
 greet:t=>({a:{up:[.60,.10,.42],fore:[.16+.24*S(t*9.5),.95,.24]},tilt:.07,look:.04}),
 explain:t=>({a:{up:[.34,-.88,.34],fore:[.20,.18+.16*S(t*5.2),.95]},nod:.03*S(t*5.2),look:.05}),
 open:t=>({a:{up:[.44,-.86,.26],fore:[.50,.10+.10*S(t*4.6),.84]},b:{up:[.44,-.86,.26],fore:[.50,.02+.10*S(t*4.6+.5),.84]},bend:-.03}),
 heart:()=>({a:{up:[.36,-.86,.36],fore:[-.62,.46,.63]},nod:.09,tilt:.06}),
 think:t=>({a:{up:[.16,-.80,.58],fore:[-.34,.90,.26]},b:{up:[.20,-.92,.32],fore:[-.86,.10,.50]},tilt:.11,look:.12+.03*S(t*1.6),nod:-.06}),
 ask:()=>({a:{up:[.44,-.88,.18],fore:[.74,.20,.64]},b:{up:[.44,-.88,.18],fore:[.74,.14,.64]},tilt:.12,nod:-.04}),
 point:()=>({a:{up:[.72,-.42,.54],fore:[.84,.06,.54]},look:.24,lean:-.03}),
 cheer:t=>({a:{up:[.56,-.46,.52],fore:[.16,.95,.26]},b:{up:[.56,-.50,.50],fore:[.16,.93,.30]},nod:-.09,bend:-.05,hop:Math.max(0,S(t*9))*(t<.7?1:0)}),
 gentle:t=>({a:{up:[.32,-.90,.30],fore:[.30,.04,.95]},look:.13*S(t*7)*(t<1.4?1:0),tilt:.06,nod:.03})
};
const easeOut=x=>{x=Math.max(0,Math.min(1,x));return 1-(1-x)**3};
// The pose snaps in within a quarter second, holds, and relaxes once the line has settled.
function moodPose(name,t,size,hand){
 const p=poseBook[name](t),flip=v=>v&&{up:unitVec(v.up),fore:unitVec(v.fore)},right=v=>v&&{up:mirror(v.up),fore:mirror(v.fore)};
 const lead=flip(p.a),other=flip(p.b),side=hand?1:-1;
 // arms[0] is the character's right arm, on the -x side.
 return {arms:hand?[right(other),lead]:[right(lead),other],nod:(p.nod||0)*size,look:(p.look||0)*size*side,tilt:(p.tilt||0)*size*side,bend:(p.bend||0)*size,lean:(p.lean||0)*size*side,hop:(p.hop||0)*size}
}
function mixPose(a,b,k,wa,wb){
 const out={arms:[0,1].map(i=>{
  const p=a.arms[i],q=b.arms[i];
  if(!p&&!q)return null;
  if(!p)return {...q,w:wb*k};
  if(!q)return {...p,w:wa*(1-k)};
  const l=(m,n)=>unitVec(m.map((v,j)=>v+(n[j]-v)*k));
  return {up:l(p.up,q.up),fore:l(p.fore,q.fore),w:wa+(wb-wa)*k}
 })};
 for(const f of ['nod','look','tilt','bend','lean','hop'])out[f]=a[f]+(b[f]-a[f])*k;
 return out
}
function speakerPose(id){
 const w=mannerOf(id),name=n=>n==='plain'?w.plain:n,t=clock,age=(clock-line.cue)*w.pace;
 const hold=line.done?1-easeOut((clock-line.doneAt-1.5)/.7):1;
 const now=line.done&&hold<=0?'rest':name(line.mood);
 const g=mixPose(moodPose(name(line.from),9,w.size,w.hand),moodPose(now,age,w.size,w.hand),easeOut(age/.26),1,hold);
 for(const f of ['nod','look','tilt','bend','lean'])g[f]*=now==='rest'?1:.35+.65*hold;
 // Small life under everything: weight shifting, and the head riding the voice.
 g.lean+=.018*S(t*.9*w.pace);g.look+=.03*S(t*.63+1);g.nod+=.05*line.voice*S(t*8.2)+.012*S(t*1.9);
 return g
}
// The trainer hears each sentence end, tilts at a question and perks up at good news.
function listenerPose(){
 const g={arms:[null,null],nod:.012*S(clock*1.8),look:.02*S(clock*.7),tilt:0,bend:0,lean:.012*S(clock*.8+2),hop:0};
 if(!line)return g;
 const age=clock-line.cue,back=line.index>0||line.done?clock-(line.done?line.doneAt:line.cue):9;
 if(back<.62)g.nod+=.15*Math.abs(S(Math.PI*back/.31))*(1-back/.62);
 const k=easeOut(age/.35);
 if(line.mood==='ask'||line.mood==='think')g.tilt=.10*k;
 if(line.mood==='cheer'){g.nod-=.05*k;g.bend=-.02*k}
 return g
}
// Resident scans have no motion clips, so build their resting pose here: arms down, breathing.
const aboutX=a=>[S(a/2),0,0,C(a/2)],aboutZ=a=>[0,0,S(a/2),C(a/2)];
function restQuat(m,k,t){
 if(k===4)return aboutZ(m.armRest);
 if(k===10)return aboutZ(-m.armRest);
 if(k===2)return aboutX(.022*S(t*1.92));
 return [0,0,0,1]
}
const speaks=p=>!!line&&conversationFocus?.p===p&&!still();
// Pals have no hands or painted lips to move. They bounce on the words, nod and tilt instead.
function palTalk(a){
 if(!speaks(conversationFocus.p)||a!==conversationFocus.p&&a.npc!==conversationFocus.p.npc)return a;
 const v=line.voice,age=clock-line.cue,cheer=line.mood==='cheer'||line.mood==='greet'||line.mood==='open';
 const hop=cheer&&age<.62?Math.abs(S(Math.PI*age/.31))*(1-age/.62):0,side=line.index%2?1:-1;
 return {...a,onFoot:true,motion:0,y:(a.y||0)+.13*hop,lift:.9*hop,landing:0,bank:(line.mood==='ask'||line.mood==='think'?.8:.25)*side*easeOut(age/.4),
  pitch:.055*v*S(clock*9)+(line.mood==='heart'?.12:line.mood==='gentle'?.07:0)*easeOut(age/.3),yaw:a.yaw+.10*side*easeOut(age/.5)+.03*S(clock*1.3)}
}
// The companion looks from one speaker to the other.
const palListens=a=>still()||!line?a:{...a,yaw:a.yaw+.16*S(clock*.55),bank:.2*S(clock*.9),pitch:clock-line.cue<.5?.08*S(Math.PI*(clock-line.cue)/.5):0};
