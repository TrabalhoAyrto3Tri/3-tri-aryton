// =========================
// CONFIGURAÇÃO INICIAL
// =========================
const precoBase = {
  'corte-cabelo': 30,
  'barba': 30,
  'corte-barba': 45,
  'sobrancelha': 5,
  'corte-infantil': 25,
  'kauan': 5
};

const sections = {
  hero: document.getElementById('hero'),
  services: document.getElementById('services'),
  team: document.getElementById('team'),
  gallery: document.getElementById('gallery'),
  promotions: document.getElementById('promotions'),
  booking: document.getElementById('booking'),
  faq: document.getElementById('faq'),
  confirmation: document.getElementById('confirmation')
};

// =========================
// NAVEGAÇÃO SUAVE
// =========================
const navLinks = document.querySelectorAll('nav a[data-target]');
navLinks.forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const target = link.getAttribute('data-target');
    showSection(target);
    navLinks.forEach(l => l.classList.remove('active'));
    link.classList.add('active');
  });
});

function showSection(name){
  for(const key in sections){
    if(sections.hasOwnProperty(key)){
      if(key === name){
        sections[key].classList.remove('hidden');
        sections[key].scrollIntoView({behavior:'smooth'});
        sections[key].classList.add('fade-in');
        // Adiciona foco para acessibilidade
        sections[key].setAttribute('tabindex','0');
        sections[key].focus();
      } else {
        sections[key].classList.add('hidden');
        sections[key].classList.remove('fade-in');
      }
    }
  }
}

// =========================
// DARK MODE AUTOMÁTICO
// =========================
const toggleDark = document.getElementById('toggleDarkMode');

function aplicarDarkMode(){
  const hora = new Date().getHours();
  if(hora >= 18 || hora < 6){
    document.body.classList.add('dark-mode');
  }
}
toggleDark.addEventListener('click', () => {
  document.body.classList.toggle('dark-mode');
});
aplicarDarkMode();

// =========================
// CALENDÁRIO INTERATIVO
// =========================
const calendar = document.getElementById('calendar');
const bookingForm = document.getElementById('booking-form');
const timeSelect = document.getElementById('time');

function criarCalendario(){
  const hoje = new Date();
  for(let i=0;i<14;i++){
    const data = new Date();
    data.setDate(hoje.getDate() + i);
    const dia = data.getDate();
    const mes = data.getMonth() + 1;
    const ano = data.getFullYear();
    const button = document.createElement('button');
    button.textContent = `${dia}/${mes}`;
    button.classList.add('calendar-day');
    button.dataset.date = `${ano}-${mes.toString().padStart(2,'0')}-${dia.toString().padStart(2,'0')}`;
    
    // Feedback visual ao passar mouse
    button.addEventListener('mouseenter', () => {
      button.style.transform = "scale(1.1)";
    });
    button.addEventListener('mouseleave', () => {
      button.style.transform = "scale(1)";
    });

    button.addEventListener('click', ()=> selecionarData(button));
    calendar.appendChild(button);
  }
}

let dataSelecionada = null;
function selecionarData(btn){
  document.querySelectorAll('.calendar-day').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');

  // Feedback visual com animação
  btn.animate([{transform: 'scale(1.2)'},{transform: 'scale(1)'}], {duration:200});
  
  dataSelecionada = btn.dataset.date;
  atualizarHorarioDisponivel();
}

function atualizarHorarioDisponivel(){
  timeSelect.innerHTML = '';
  timeSelect.disabled = false;
  for(let h=9; h<=18; h++){
    const option = document.createElement('option');
    option.value = `${h.toString().padStart(2,'0')}:00`;
    option.textContent = `${h.toString().padStart(2,'0')}:00`;
    timeSelect.appendChild(option);
  }
  // Scroll para horário
  timeSelect.scrollIntoView({behavior:'smooth'});
}

// =========================
// CÁLCULO DE PREÇO
// =========================
const serviceSelect = document.getElementById('service');
const eyebrowsCheckbox = document.getElementById('eyebrows');
const barberSelect = document.getElementById('barber');
const priceDisplay = document.getElementById('priceDisplay');

function calculaPreco(){
  let preco = precoBase[serviceSelect.value] || 0;
  if(eyebrowsCheckbox.checked) preco += precoBase['sobrancelha'];
  if(barberSelect.value==='kauan') preco += precoBase['kauan'];
  return preco;
}

function formatPrice(value){
  return `R$ ${value.toFixed(2).replace('.',',')}`;
}

function atualizarPreco(){
  priceDisplay.textContent = "Preço Total: "+formatPrice(calculaPreco());

  // Animação de atualização
  priceDisplay.animate([{opacity:0},{opacity:1}],{duration:200});
}

serviceSelect.addEventListener('change', atualizarPreco);
eyebrowsCheckbox.addEventListener('change', atualizarPreco);
barberSelect.addEventListener('change', atualizarPreco);
atualizarPreco();

// =========================
// VALIDAÇÃO FORMULÁRIO
// =========================
const errorName = document.getElementById('error-name');
const errorTime = document.getElementById('error-time');
const errorDate = document.getElementById('error-date');

function limparErros(){
  errorName.textContent = '';
  errorDate.textContent = '';
  errorTime.textContent = '';
}

function validarFormulario(){
  limparErros();
  let valido = true;

  const nome = bookingForm.name.value.trim();
  if(nome.length < 3){
    errorName.textContent = "Informe seu nome completo";
    valido = false;
    // Animação de erro
    errorName.animate([{color:'#f1c40f'},{color:'#e74c3c'}],{duration:400});
  }
  if(!dataSelecionada){
    errorDate.textContent = "Selecione uma data";
    valido = false;
    errorDate.animate([{color:'#f1c40f'},{color:'#e74c3c'}],{duration:400});
  }
  const hora = bookingForm.time.value;
  if(!hora){
    errorTime.textContent = "Selecione um horário";
    valido = false;
    errorTime.animate([{color:'#f1c40f'},{color:'#e74c3c'}],{duration:400});
  }
  return valido;
}

// =========================
// ENVIO FORMULÁRIO
// =========================
let agendamentoAtual = null;

bookingForm.addEventListener('submit', e=>{
  e.preventDefault();
  if(!validarFormulario()) return;

  agendamentoAtual = {
    nome: bookingForm.name.value.trim(),
    data: dataSelecionada,
    hora: bookingForm.time.value,
    servico: serviceSelect.options[serviceSelect.selectedIndex].text,
    servicoValue: serviceSelect.value,
    sobrancelha: eyebrowsCheckbox.checked,
    profissional: barberSelect.options[barberSelect.selectedIndex].text,
    preco: calculaPreco()
  };

  showResumoAgendamento();
  showSection('confirmation');

  // Feedback visual
  document.getElementById('confirmation').animate([{opacity:0},{opacity:1}],{duration:400});
});

// =========================
// RESUMO AGENDAMENTO
// =========================
function showResumoAgendamento(){
  const confirmDetails = document.getElementById('confirmDetails');
  confirmDetails.innerHTML = `
    <li><strong>Nome:</strong> ${agendamentoAtual.nome}</li>
    <li><strong>Data:</strong> ${agendamentoAtual.data}</li>
    <li><strong>Hora:</strong> ${agendamentoAtual.hora}</li>
    <li><strong>Serviço:</strong> ${agendamentoAtual.servico}${agendamentoAtual.sobrancelha?' + sobrancelha':''}</li>
    <li><strong>Profissional:</strong> ${agendamentoAtual.profissional}</li>
    <li><strong>Preço:</strong> ${formatPrice(agendamentoAtual.preco)}</li>
  `;
  const confirmMessage = document.getElementById('confirmMessage');
  confirmMessage.textContent = "Obrigado! Seu horário foi confirmado.";
}

// =========================
// BOTÃO LIMPAR FORMULÁRIO
// =========================
document.getElementById('clearForm').addEventListener('click', e=>{
  e.preventDefault();
  bookingForm.reset();
  atualizarPreco();
  limparErros();
  dataSelecionada = null;
  timeSelect.innerHTML = '<option value="">Selecione um dia no calendário</option>';
  timeSelect.disabled = true;
});
