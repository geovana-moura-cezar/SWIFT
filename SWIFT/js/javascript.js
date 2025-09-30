function aumentar(btn) {
  let input = btn.parentNode.querySelector("input");
  input.value = parseInt(input.value) + 1;
}
function diminuir(btn) {
  let input = btn.parentNode.querySelector("input");
  let valor = parseInt(input.value);
  if (valor > 1) {
    input.value = valor - 1;
  }
}

// Função para obter carrinho (pode ser usada em outras páginas)
function getCarrinho() {
  return JSON.parse(localStorage.getItem('carrinho')) || [];
}

function adicionarComQtd(btn) {
      const nome = btn.getAttribute('data-nome');
      const preco = btn.getAttribute('data-preco');
      const img = btn.getAttribute('data-img');
      // Busca o input de quantidade na mesma card
      let input = btn.closest('.card-body').querySelector('input[type="text"]');
      let qtd = 1;
      if (input && !isNaN(parseInt(input.value))) {
        qtd = parseInt(input.value);
      }
      let carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
      let existente = carrinho.find(item => item.nome === nome);
      if (existente) {
        existente.qtd += qtd;
      } else {
        carrinho.push({ nome, preco, img, qtd });
      }
      localStorage.setItem('carrinho', JSON.stringify(carrinho));
      // Atualiza o iframe do carrinho via postMessage 
      const iframe = document.querySelector('iframe[src="carrinho.html"]');
      if (iframe && iframe.contentWindow) {
        try {
          iframe.contentWindow.postMessage({atualizarCarrinho: true}, '*');
        } catch (e) {}
      }
      // Toast visual não bloqueante
      mostrarToast('Produto adicionado ao carrinho!');
    }
    // Função para mostrar toast
    function mostrarToast(msg) {
      let toast = document.getElementById('toast-carrinho');
      if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast-carrinho';
        toast.style.position = 'fixed';
        toast.style.bottom = '30px';
        toast.style.right = '30px';
        toast.style.background = '#dc3545';
        toast.style.color = 'white';
        toast.style.padding = '16px 32px';
        toast.style.borderRadius = '8px';
        toast.style.boxShadow = '0 2px 8px rgba(0,0,0,0.2)';
        toast.style.fontSize = '1.1rem';
        toast.style.zIndex = '9999';
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s';
        document.body.appendChild(toast);
      }
      toast.textContent = msg;
      toast.style.opacity = '1';
      setTimeout(() => {
        toast.style.opacity = '0';
      }, 1800);
    }

    document.addEventListener('DOMContentLoaded', function() {
      // Modal Carrinho
      var cartModal = new bootstrap.Modal(document.getElementById('cartModal'));
      document.getElementById('openCartModal').addEventListener('click', function(e) {
        e.preventDefault();
        cartModal.show();
      });

    });