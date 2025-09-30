// Botão 'Continuar comprando': fecha modal ou redireciona para index.html
document.addEventListener('DOMContentLoaded', function() {
  const btnContinuar = document.getElementById('btn-continuar-comprando');
  if (btnContinuar) {
    btnContinuar.addEventListener('click', function() {
      let closed = false;
      try {
        if (window.parent && window.parent.document) {
          const modal = window.parent.document.getElementById('cartModal');
          if (modal && window.parent.bootstrap) {
            const bsModal = window.parent.bootstrap.Modal.getInstance(modal);
            if (bsModal) {
              bsModal.hide();
              closed = true;
            }
          }
        }
      } catch(e) {}
      if (!closed) {
        if (window.top) {
          window.top.location.href = 'index.html';
        } else {
          window.location.href = 'index.html';
        }
      }
    });
  }
});
// Função para renderizar o carrinho
function renderCarrinho() {
  let carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
  let lista = document.getElementById('carrinho-lista');
  if (!lista) return;
  lista.innerHTML = '';
  let subtotal = 0;
  if (carrinho.length === 0) {
    lista.innerHTML = '<div class="list-group-item">Carrinho vazio.</div>';
  } else {
    carrinho.forEach((item, idx) => {
      let precoTotal = (parseFloat(item.preco) * item.qtd);
      subtotal += precoTotal;
      lista.innerHTML += `
        <div class="list-group-item d-flex justify-content-between align-items-center cart-item">
          <div class="d-flex align-items-center">
            <img src="${item.img}" alt="${item.nome}" style="width:60px;height:60px;object-fit:cover;margin-right:10px;">
            <div>
              <h6>${item.nome}</h6>
              <div class="input-group input-group-sm" style="width:120px;">
                <button class="btn btn-outline-secondary btn-sm cart-btn-qty" onclick="alterarQtd(${idx}, -1)">-</button>
                <input type="text" class="form-control text-center" value="${item.qtd}" readonly>
                <button class="btn btn-outline-secondary btn-sm cart-btn-qty" onclick="alterarQtd(${idx}, 1)">+</button>
              </div>
              <button class="btn btn-link text-danger p-0 mt-1 cart-remove" onclick="removerItem(${idx})">Remover</button>
            </div>
          </div>
          <span>R$ ${(precoTotal).toFixed(2).replace('.', ',')}</span>
        </div>
      `;
    });
  }
  let subtotalEl = document.getElementById('subtotal');
  let totalEl = document.getElementById('total');
  if (subtotalEl) subtotalEl.textContent = 'Subtotal: R$ ' + subtotal.toFixed(2).replace('.', ',');
  if (totalEl) totalEl.textContent = 'Total: R$ ' + subtotal.toFixed(2).replace('.', ',');
}

// Função para alterar quantidade
function alterarQtd(idx, delta) {
  let carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
  if (!carrinho[idx]) return;
  carrinho[idx].qtd += delta;
  if (carrinho[idx].qtd < 1) carrinho[idx].qtd = 1;
  localStorage.setItem('carrinho', JSON.stringify(carrinho));
  renderCarrinho();
}

// Função para remover item
function removerItem(idx) {
  let carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
  carrinho.splice(idx, 1);
  localStorage.setItem('carrinho', JSON.stringify(carrinho));
  renderCarrinho();
}

// Função para adicionar produto ao carrinho
function adicionarComQtd(btn) {
  const nome = btn.getAttribute('data-nome');
  const preco = btn.getAttribute('data-preco');
  const img = btn.getAttribute('data-img');
  let input = btn.closest('.card-body')?.querySelector('input[type="text"]');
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
  mostrarToast('Produto adicionado ao carrinho!');
}

// Toast visual não bloqueante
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

// Inicialização para carrinho.html
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('carrinho-lista')) {
      renderCarrinho();
    }
  });
  // Ouve mensagens do parent para atualizar o carrinho sem recarregar
  window.addEventListener('message', function(event) {
    if (event.data && event.data.atualizarCarrinho) {
      renderCarrinho();
    }
  });
}

// Inicialização para index.html
if (typeof bootstrap !== 'undefined' && document.getElementById('cartModal')) {
  var cartModal = new bootstrap.Modal(document.getElementById('cartModal'));
  var openCartBtn = document.getElementById('openCartModal');
  if (openCartBtn) {
    openCartBtn.addEventListener('click', function(e) {
      e.preventDefault();
      cartModal.show();
    });
  }
}
