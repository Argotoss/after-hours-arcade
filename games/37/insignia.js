(function(){
"use strict";
const path=(d,more="")=>'<path d="'+d+'" '+more+'/>';
const star=(x,y,r)=>'<path fill="currentColor" stroke="none" transform="translate('+x+' '+y+') scale('+r/10+')" d="M0 -10 Q1 -1 8 0 Q1 1 0 10 Q-1 1 -8 0 Q-1 -1 0 -10"/>';
const frame=(body,view="0 0 64 64")=>'<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="'+view+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+body+'</svg>';
const icons={
moon:path("M43 7a25 25 0 1 0 13 34A21 21 0 0 1 43 7Z","fill='currentColor'")+star(45,24,9)+star(56,12,4)+star(28,9,3),
key:path("M36 29a13 13 0 1 1 4 4L33 40 38 45 33 50 28 45 23 50 28 55 23 60 12 49Z","fill='currentColor' fill-rule='evenodd'").replace('49Z','49Z M47 14a5 5 0 1 0 0.1 0Z')+path("M9 55 34 30 M21 50l6 6","stroke-width='3'")+star(15,18,8)+star(7,28,4),
wing:path("M5 53 C20 51 9 29 28 23 Q49 18 59 7 Q54 23 31 30 Q46 27 54 22 Q48 35 27 37 Q39 38 46 35 Q42 45 24 45 Q33 47 37 46 Q29 56 5 53Z","fill='currentColor'")+star(17,12,7)+star(8,20,3),
light:path("M24 45c0-11-9-11-9-22a17 17 0 1 1 34 0c0 11-9 11-9 22z M24 50h16 M26 55h12 M29 60h6 M30 44l-4-21 6 6 6-6-4 21 M5 23H0 M59 23h5 M11 7 6 2 M53 7l5-5 M12 40l-6 6 M52 40l6 6","stroke-width='3'"),
sound:path("M9 25h10l13-12v38L19 39H9Z M42 21q11 11 0 22 M49 14q18 18 0 36","stroke-width='4'"),
mute:path("M9 25h10l13-12v38L19 39H9Z M44 25l13 14 M57 25 44 39","stroke-width='4'"),
letter:path("M5 12h54v40H5Z M5 12 32 35 59 12 M5 52 25 30 M59 52 39 30","stroke-width='3'"),
tick:path("M8 32l15 15L56 14","stroke-width='5'"),
left:path("M6 17h52v30H6z M32 17v30 M10 34c4-17 27-24 39-4 M39 28l10 3 2-10","stroke-width='3'"),
right:path("M6 17h52v30H6z M32 17v30 M54 34c-4-17-27-24-39-4 M25 28l-10 3-2-10","stroke-width='3'")
};
icons.crest=path("M37 24h46v31H37Z M37 24l23 18 23-18 M37 55l17-18 M83 55 66 37 M34 28Q10 25 2 14q5 14 29 20 M31 39q-16-3-21-10 3 10 21 15 M31 49q-8-2-12-6 3 7 12 10 M86 28q24-3 32-14-5 14-29 20 M89 39q16-3 21-10-3 10-21 15 M89 49q8-2 12-6-3 7-12 10")+star(60,12,10)+star(47,15,4)+star(73,15,4);
window.dldIcon=name=>frame(icons[name]||"",name==="crest"?"0 0 120 64":"0 0 64 64");
})();
