const SiftStyles=`
:host{display:block;color:#181823;--ink:#181823;--dim:#646574;--line:#e1e2e9;--soft:#f1f2f7;--paper:#fff;--purple:#6840df;--tint:#f1edff;--edge:#ae96ff;--shadow:0 1px 3px #13063b0c; font:14px/1.4 Roboto,Arial,sans-serif;letter-spacing:0; color-scheme:light}
:host-context(html[dark]),:host-context(ytd-app[dark]){color-scheme:dark;--ink:#f7f6fd;--dim:#b7b5c4;--line:#38373f;--soft:#29292e;--paper:#19191e;--purple:#bfa8ff;--tint:#352754;--edge:#8f70dd;color:#fafafa}
*{box-sizing:border-box}
button,a,input,select{font:inherit;color:inherit;letter-spacing:inherit}
button,a{outline-offset:4px;display:inline-flex;align-items:center;justify-content:center;gap:8px;white-space:nowrap;cursor:pointer;border:0;background:none;padding:0;text-decoration:none;color:var(--ink);font-weight:500;transition:background .14s ease,border-color .14s,color .14s}
button:focus-visible,a:focus-visible{outline:2px solid var(--edge)}
button:disabled{opacity:.56;cursor:default}
[hidden]{display:none!important}
.ic{width:17px;height:17px;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round;stroke-width:1.9;fill:none;flex:none}
.logo{display:inline-flex;width:24px;height:24px;flex:none}
.logo svg{width:100%;height:100%}
.nav{display:flex;width:100%;height:40px;border-radius:10px;padding:0 12px;justify-content:flex-start;gap:24px;font-size:14px;font-weight:450}
.nav:hover{background:var(--soft)}
.nav.on,.nav.mini.on,.nav.on:hover{background:var(--tint);color:var(--purple);font-weight:600}
.nav.mini{padding:0;height:66px;flex-direction:column;font-size:10px;gap:4px;width:64px;margin:2px auto;justify-content:center}
.nav.fallback{width:auto;font-size:13px;padding:0 13px;gap:7px;margin-left:8px;border-radius:22px;background:var(--tint);color:var(--purple);height:34px}
.nav.fallback .logo{width:20px;height:20px}
.wrap{padding:26px 0 22px;color:var(--ink);position:relative}
.title,.row,.topics,.formats,.actions,.tools,.fieldrow,.dialog-head,.toggle,.custom{display:flex;align-items:center;gap:10px}
.title{flex-wrap:wrap;margin-bottom:20px}
.title .logo{width:36px;height:36px}
h1,h2,p{margin:0}
h1{font-size:31px;letter-spacing:-1.25px;line-height:1.16;font-weight:750}
.title small{color:var(--dim);font-size:13px;font-weight:400;display:flex;align-items:center;gap:7px;margin-left:5px}
.title small:before{content:'';width:7px;height:7px;border-radius:50%;background:#16ad7a}
.right{margin-left:auto}
.exit{color:var(--dim);padding:7px 10px;border-radius:9px;font-size:13px}
.exit:hover,.x:hover{background:var(--soft);color:var(--purple)}
#update{display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap;margin:0 0 20px;padding:18px;border:1px solid var(--edge);background:var(--tint);border-radius:16px}
.release-icon{display:grid;place-items:center;background:var(--paper);border-radius:12px;color:var(--purple);width:38px;height:38px}
.release-icon .ic{width:21px;height:21px}
.release-copy{flex:1 1 260px;min-width:0;overflow-wrap:anywhere}
.release-copy strong{font-size:17px}
.release-copy ul{margin:6px 0;padding-left:18px}
.release-copy small,#preview,#later{font-size:13px;color:var(--dim)}
.release-copy .link{font-size:13px;gap:2px;margin:5px 0 0 6px}
.release-actions{display:grid;gap:10px;align-self:center}
#later:hover{color:var(--purple);text-decoration:underline}
.topics,.row,.fieldrow{flex-wrap:wrap}
.topics{gap:8px}
.chip,.btn,.cta,.sort{background:var(--paper);border:1px solid var(--line);border-radius:11px;height:38px;padding:0 14px;box-shadow:var(--shadow);font-size:14px}
.chip{border-radius:30px;height:38px}
.chip .ic{color:var(--accent)}
.chip.on{background:var(--tint);border-color:var(--edge);color:var(--purple);font-weight:600}
.chip.on .ic:last-child{width:14px;stroke-width:2.6;color:var(--purple)}
.chip.add{border-style:dashed;color:var(--dim);background:transparent;box-shadow:none}
.chip:hover,.btn:hover,.sort:hover{color:var(--purple);border-color:var(--edge)}
.row{margin-top:22px;justify-content:space-between;gap:12px}
.formats{padding:4px;background:var(--soft);border-radius:12px;gap:1px}
.formats button{padding:0 14px;height:33px;border-radius:9px;font-size:13px;gap:6px;color:var(--dim)}
.formats button.on{background:var(--paper);color:var(--ink);box-shadow:0 1px 5px #100b3017;font-weight:600}
.formats button:hover{color:var(--purple)}
.tools{gap:8px;flex-wrap:wrap}
.sort{display:inline-flex;align-items:center;position:relative;gap:6px;padding-inline:12px}
.sort select{position:absolute;inset:0;width:100%;cursor:pointer;opacity:0}
.sort:focus-within{outline:2px solid var(--edge)}
.sort .ic,.btn .ic{width:16px}
.cta{background:#6941e7;border-color:#6941e7;color:#fff;font-weight:600}
.cta:hover{background:#572ecb}
.btn.on{background:var(--tint);color:var(--purple);border-color:var(--edge)}
.note{font-size:13px;color:var(--dim);margin-top:14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.link{color:var(--purple);font-weight:600}
.note .link:hover{text-decoration:underline}
.tag{background:var(--tint);color:var(--purple);padding:5px 10px;border-radius:8px;font-size:12px;white-space:normal;max-width:100%;overflow-wrap:anywhere}
.tag .ic{width:14px}
dialog{box-sizing:border-box;width:min(460px,93vw);border:1px solid var(--line);background:var(--paper);padding:22px 24px;border-radius:21px;color:var(--ink);max-height:88vh;box-shadow:0 16px 70px #10102533;overscroll-behavior:contain}
dialog::backdrop{background:#13122566;backdrop-filter:blur(4px)}
.dialog-head,.actions,.custom,.toggle{justify-content:space-between}
.dialog-head{margin-bottom:12px}
h2{font-size:23px;letter-spacing:-.65px}
.x{width:33px;height:33px;border-radius:9px;flex:none}
.x .ic{width:18px;height:18px}
dialog p,.toggle small,.custom small{display:block;color:var(--dim);font-size:13px;font-weight:400;line-height:1.5}
.fieldrow label{flex:1;min-width:136px}
form>label,.fieldrow{margin-top:16px}
form label{display:block;font-size:13px;font-weight:600}
dialog label>input:not([type=checkbox]),dialog select{display:block;width:100%;border:1px solid var(--line);border-radius:10px;background:var(--soft);margin-top:6px;padding:11px;font-size:14px;font-weight:400}
.toggle input{width:18px;height:18px;accent-color:#6941e7;flex:none}
.toggle small{margin-top:4px}
.actions{margin-top:20px;border-top:1px solid var(--line);padding-top:16px}
.custom{margin-top:12px;overflow-wrap:anywhere;padding:8px 0}
.error{color:#d25740;margin:6px 0}
@media(max-width:780px){.title{gap:6px}.title small{display:none}.row{gap:10px;margin-top:16px}.wrap{padding:18px 0}.chip,.btn,.cta,.sort{font-size:13px;padding:0 10px}.formats button{padding:0 10px}.exit{font-size:12px;padding-inline:5px}h1{font-size:25px}.title .logo{width:29px;height:29px}.nav.fallback{font-size:0;padding:5px;gap:0}}
`;
