document.getElementById('lang').addEventListener('click',function(){
  var d=document.documentElement,en=d.lang!=='en';
  d.lang=en?'en':'ar';d.dir=en?'ltr':'rtl';
  history.replaceState(null,'',en?'#en':location.pathname+location.search);
});
