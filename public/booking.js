(function(){
  const logoutBtn = document.getElementById('logout');
  const serviceGroup = document.getElementById('service-group');
  const dateInput = document.getElementById('date');
  const timeSelect = document.getElementById('time');
  const barbersList = document.getElementById('barbers');
  const confirmBtn = document.getElementById('confirm');

  let state = {
    service: 'Haircut',
    date: '',
    time: '',
    barberId: ''
  };

  function setActiveService(service){
    state.service = service;
    document.querySelectorAll('.chip').forEach(el=>{
      el.classList.toggle('active', el.getAttribute('data-service') === service);
    });
    if(state.date && state.barberId){
      loadAvailability();
    }
  }

  function renderBarbers(barbers){
    barbersList.innerHTML = '';
    barbers.forEach(b => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'list-item';
      item.innerHTML = `
        <img class="avatar" src="${b.avatar}" alt="${b.name}">
        <div>
          <div class="name">${b.name}</div>
          <div class="rating">Rating: ${b.rating}</div>
        </div>`;
      item.addEventListener('click', ()=>{
        state.barberId = b.id;
        document.querySelectorAll('.list-item').forEach(i=>i.classList.remove('selected'));
        item.classList.add('selected');
        if(state.date){ loadAvailability(); }
      });
      barbersList.appendChild(item);
    });
  }

  function renderTimes(slots){
    timeSelect.innerHTML = '';
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = slots.length ? 'Select time' : 'No slots available';
    timeSelect.appendChild(placeholder);
    for(const s of slots){
      const opt = document.createElement('option');
      opt.value = s;
      opt.textContent = s;
      timeSelect.appendChild(opt);
    }
  }

  async function loadBarbers(){
    try{
      const { barbers } = await API.barbers();
      renderBarbers(barbers);
    }catch(err){ toast(err.message); }
  }

  async function loadAvailability(){
    try{
      const params = { barberId: state.barberId, date: state.date, service: state.service };
      const res = await API.availability(params);
      renderTimes(res.slots);
    }catch(err){ toast(err.message); }
  }

  confirmBtn.addEventListener('click', async ()=>{
    try{
      if(!state.barberId || !state.date || !timeSelect.value){
        toast('Please select barber, date and time');
        return;
      }
      const payload = { barberId: state.barberId, date: state.date, time: timeSelect.value, service: state.service };
      const { appointment } = await API.createAppointment(payload);
      toast('Appointment confirmed on '+appointment.date+' at '+appointment.time);
      timeSelect.value = '';
    }catch(err){ toast(err.message); }
  });

  // Event wiring
  serviceGroup.addEventListener('click', (e)=>{
    const btn = e.target.closest('button[data-service]');
    if(btn){ setActiveService(btn.getAttribute('data-service')); }
  });

  dateInput.addEventListener('change', ()=>{
    state.date = dateInput.value;
    if(state.barberId) loadAvailability();
  });

  timeSelect.addEventListener('change', ()=>{ state.time = timeSelect.value; });

  logoutBtn.addEventListener('click', ()=>{
    localStorage.removeItem('token');
    window.location.href = '/';
  });

  // Init
  (async function init(){
    // simple auth guard
    try{ await API.me(); } catch{ window.location.href = '/'; return; }

    // pre-select today
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth()+1).padStart(2,'0');
    const dd = String(today.getDate()).padStart(2,'0');
    state.date = `${yyyy}-${mm}-${dd}`;
    dateInput.value = state.date;

    setActiveService(state.service);
    await loadBarbers();
  })();
})();