document.querySelectorAll('.orixa-botao').forEach(botao=>{
  botao.addEventListener('click',()=>{
    const item=botao.closest('.orixa');
    const aberto=item.classList.contains('aberto');

    document.querySelectorAll('.orixa').forEach(o=>{
      o.classList.remove('aberto');
      o.querySelector('.orixa-botao').setAttribute('aria-expanded','false');
    });

    if(!aberto){
      item.classList.add('aberto');
      botao.setAttribute('aria-expanded','true');
    }
  });
});
