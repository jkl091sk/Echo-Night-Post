// Управление и раскладка для телефона
if(/Android/i.test(navigator.userAgent)){document.body.classList.add('mobile');const s=document.createElement('style');s.textContent=`
body.mobile{padding:0;min-height:0;height:100vh;overflow:hidden;display:grid;place-items:center;user-select:none;-webkit-user-select:none}
.mobile header,.mobile .tape,.mobile .hint,.mobile #bFull,.mobile #bSound{display:none!important}
.mobile main{width:min(100vw,calc(100vh*24/13));max-width:none}
.mobile .pad{display:block!important;margin:0}.mobile .pad button{position:fixed;bottom:12px;width:76px;height:70px;opacity:.65;z-index:3;touch-action:none}
.mobile .pad [data-k=l]{left:12px}.mobile .pad [data-k=r]{left:100px}.mobile .pad [data-k=j]{right:12px}
.mobile .actions{position:fixed;right:6px;top:6px;flex-direction:column;margin:0;z-index:3}.mobile .actions button{width:68px;padding:6px 2px;font-size:10px;opacity:.8}`;document.head.append(s)}
