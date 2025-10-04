(function(){
  const loginForm = document.getElementById('login-form');
  const identifierInput = document.getElementById('login-identifier');
  const passwordInput = document.getElementById('login-password');

  const regForm = document.getElementById('register-form');
  const regName = document.getElementById('reg-name');
  const regEmail = document.getElementById('reg-email');
  const regPhone = document.getElementById('reg-phone');
  const regPassword = document.getElementById('reg-password');

  async function handleLogin(e){
    e.preventDefault();
    try{
      const { token } = await API.login(identifierInput.value.trim(), passwordInput.value);
      localStorage.setItem('token', token);
      window.location.href = '/booking';
    }catch(err){
      toast(err.message);
    }
  }

  async function handleRegister(e){
    e.preventDefault();
    try{
      const name = regName.value.trim();
      const email = regEmail.value.trim();
      const phone = regPhone.value.trim();
      const password = regPassword.value;
      if(!name || (!email && !phone) || !password) throw new Error('Fill name, password, and email or phone');
      const { token } = await API.register({ name, email: email || undefined, phone: phone || undefined, password });
      localStorage.setItem('token', token);
      window.location.href = '/booking';
    }catch(err){
      toast(err.message);
    }
  }

  loginForm.addEventListener('submit', handleLogin);
  regForm.addEventListener('submit', handleRegister);
})();