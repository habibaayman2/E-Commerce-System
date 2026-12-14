(function(){
  function init(root){
    var items=root.querySelectorAll(".faq__item");
    function set(item,open){
      item.classList.toggle("faq__item--open",open);
      item.querySelector(".faq__question").setAttribute("aria-expanded",String(open));
      item.querySelector(".faq__answer").hidden=!open;
    }
    items.forEach(function(item,i){
      var btn=item.querySelector(".faq__question");
      btn.addEventListener("click",function(){
        var willOpen=!item.classList.contains("faq__item--open");
        items.forEach(function(o){set(o,false)});
        set(item,willOpen);
      });
      btn.addEventListener("keydown",function(e){
        var n=e.key==="ArrowDown"?i+1:e.key==="ArrowUp"?i-1:null;
        if(n!==null){e.preventDefault();items[(n+items.length)%items.length].querySelector(".faq__question").focus()}
      });
    });
    items.forEach(function(o,i){set(o,i===items.length-1)}); /* Figma default: 4th question open */
  }
  document.querySelectorAll(".faq").forEach(init);
})();
