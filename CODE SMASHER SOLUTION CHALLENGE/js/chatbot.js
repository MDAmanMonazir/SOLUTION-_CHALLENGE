// HealthCare+ AI Chatbot
// Paste this script tag at the BOTTOM of each HTML file, just before </body>
// <script src="js/chatbot.js"></script>
//
// OPTIONAL: For AI-powered responses, set the API key before loading this script:
// You can use either Gemini or Anthropic API keys:
// window.GEMINI_API_KEY = 'your-gemini-key';
// window.ANTHROPIC_API_KEY = 'your-anthropic-key';
// Or save in localStorage: localStorage.setItem('gemini_api_key', 'your-key');
// If no API key is set, the chatbot will use its enhanced human-like fallback engine.

(function () {
  // ── STYLES ──
  const style = document.createElement('style');
  style.textContent = `
    #hc-fab {
      position: fixed; bottom: 28px; right: 28px; z-index: 9999;
      width: 56px; height: 56px; border-radius: 50%;
      background: #1847c9; color: white; border: none;
      box-shadow: 0 4px 16px rgba(24,71,201,0.45);
      cursor: pointer; font-size: 24px;
      display: flex; align-items: center; justify-content: center;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    #hc-fab:hover { transform: scale(1.08); box-shadow: 0 6px 22px rgba(24,71,201,0.55); }
    #hc-fab .hc-badge {
      position: absolute; top: -4px; right: -4px;
      width: 18px; height: 18px; background: #dc2626;
      border-radius: 50%; border: 2px solid white;
      font-size: 10px; font-weight: 800; color: white;
      display: flex; align-items: center; justify-content: center;
    }
    #hc-window {
      position: fixed; bottom: 96px; right: 28px; z-index: 9998;
      width: 360px; max-height: 560px;
      background: #ffffff; border-radius: 18px;
      box-shadow: 0 12px 40px rgba(0,0,0,0.18);
      display: flex; flex-direction: column; overflow: hidden;
      font-family: 'Plus Jakarta Sans', 'Segoe UI', sans-serif;
      border: 1px solid #e2e8f0;
      transform: scale(0.85) translateY(20px);
      opacity: 0; pointer-events: none;
      transition: transform 0.25s cubic-bezier(0.34,1.56,0.64,1), opacity 0.2s;
    }
    #hc-window.open {
      transform: scale(1) translateY(0);
      opacity: 1; pointer-events: all;
    }
    #hc-header {
      background: #1847c9; padding: 14px 16px;
      display: flex; align-items: center; gap: 10px; flex-shrink: 0;
    }
    #hc-header-icon {
      width: 36px; height: 36px; background: rgba(255,255,255,0.18);
      border-radius: 10px; display: flex; align-items: center;
      justify-content: center; font-size: 18px; flex-shrink: 0;
    }
    #hc-header-text { flex: 1; }
    #hc-header-title { font-size: 14px; font-weight: 700; color: white; letter-spacing: -0.02em; }
    #hc-header-sub { font-size: 11px; color: rgba(255,255,255,0.7); margin-top: 1px; }
    #hc-status {
      width: 8px; height: 8px; background: #4ade80; border-radius: 50%;
      box-shadow: 0 0 0 2px rgba(74,222,128,0.3);
    }
    #hc-close {
      background: rgba(255,255,255,0.15); border: none; color: white;
      width: 28px; height: 28px; border-radius: 50%; cursor: pointer;
      font-size: 16px; display: flex; align-items: center; justify-content: center;
      transition: background 0.15s; flex-shrink: 0;
    }
    #hc-close:hover { background: rgba(255,255,255,0.28); }
    #hc-sos-strip {
      background: #dc2626; color: white; padding: 6px 14px;
      font-size: 11px; font-weight: 700; text-align: center;
      letter-spacing: 0.02em; flex-shrink: 0;
    }
    #hc-sos-strip a { color: white; }
    #hc-messages {
      flex: 1; overflow-y: auto; padding: 14px;
      display: flex; flex-direction: column; gap: 10px;
      background: #f8fafc; min-height: 260px;
    }
    .hc-msg { display: flex; gap: 8px; align-items: flex-end; }
    .hc-msg.user { flex-direction: row-reverse; }
    .hc-avatar {
      width: 26px; height: 26px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-size: 12px; font-weight: 700; flex-shrink: 0;
      background: #e8eefb; color: #1847c9;
    }
    .hc-msg.user .hc-avatar { background: #1847c9; color: white; }
    .hc-bubble {
      max-width: 78%; padding: 9px 13px; border-radius: 16px;
      font-size: 13px; line-height: 1.55;
      background: #ffffff; color: #0f172a;
      border: 1px solid #e2e8f0; border-bottom-left-radius: 4px;
    }
    .hc-msg.user .hc-bubble {
      background: #1847c9; color: white; border: none;
      border-bottom-right-radius: 4px; border-bottom-left-radius: 16px;
    }
    .hc-chips {
      display: flex; flex-wrap: wrap; gap: 6px;
      padding: 8px 14px 4px; background: #f8fafc; flex-shrink: 0;
    }
    .hc-chip {
      font-size: 11px; font-weight: 600; padding: 4px 10px;
      border-radius: 9999px; border: 1.5px solid #1847c9;
      color: #1847c9; background: transparent;
      cursor: pointer; transition: all 0.15s;
      font-family: inherit; white-space: nowrap;
    }
    .hc-chip:hover { background: #1847c9; color: white; }
    #hc-input-row {
      display: flex; gap: 8px; padding: 10px 14px;
      border-top: 1px solid #e2e8f0; background: #ffffff; flex-shrink: 0;
    }
    #hc-input {
      flex: 1; padding: 9px 14px; border: 1px solid #e2e8f0;
      border-radius: 9999px; font-size: 13px; font-family: inherit;
      background: #f8fafc; color: #0f172a; outline: none;
      transition: border-color 0.15s;
    }
    #hc-input:focus { border-color: #1847c9; background: #fff; }
    #hc-send {
      width: 36px; height: 36px; border-radius: 50%;
      background: #1847c9; color: white; border: none; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      font-size: 15px; flex-shrink: 0; transition: background 0.15s, transform 0.1s;
    }
    #hc-send:hover { background: #0f35a0; }
    #hc-send:active { transform: scale(0.92); }
    #hc-send:disabled { background: #cbd5e1; cursor: not-allowed; }
    .hc-dot { display: inline-block; width: 5px; height: 5px; border-radius: 50%; background: #94a3b8; margin: 0 2px; animation: hcBlink 1.2s infinite; }
    .hc-dot:nth-child(2) { animation-delay: 0.2s; }
    .hc-dot:nth-child(3) { animation-delay: 0.4s; }
    @keyframes hcBlink { 0%,80%,100%{opacity:0.25} 40%{opacity:1} }
    @media (max-width: 420px) {
      #hc-window { width: calc(100vw - 24px); right: 12px; bottom: 84px; }
      #hc-fab { bottom: 20px; right: 16px; }
    }
  `;
  document.head.appendChild(style);

  // ── HTML ──
  const fab = document.createElement('button');
  fab.id = 'hc-fab';
  fab.innerHTML = '🏥<div class="hc-badge">1</div>';
  fab.title = 'HealthCare+ Assistant';

  const win = document.createElement('div');
  win.id = 'hc-window';
  win.innerHTML = `
    <div id="hc-sos-strip">⚡ Life-threatening emergency? Call <a href="tel:108">108</a> now</div>
    <div id="hc-header">
      <div id="hc-header-icon">🏥</div>
      <div id="hc-header-text">
        <div id="hc-header-title">HealthCare+ Assistant</div>
        <div id="hc-header-sub">Emergency healthcare help · India</div>
      </div>
      <div id="hc-status"></div>
      <button id="hc-close">✕</button>
    </div>
    <div id="hc-messages"></div>
    <div class="hc-chips" id="hc-chips">
      <button class="hc-chip" onclick="hcSendChip('Find nearby hospitals')">🏥 Hospitals</button>
      <button class="hc-chip" onclick="hcSendChip('How does SOS work?')">🚨 SOS</button>
      <button class="hc-chip" onclick="hcSendChip('Set medicine reminder')">💊 Reminder</button>
      <button class="hc-chip" onclick="hcSendChip('Emergency numbers India')">📞 Contacts</button>
      <button class="hc-chip" onclick="hcSendChip('Update medical profile')">👤 Profile</button>
    </div>
    <div id="hc-input-row">
      <input id="hc-input" placeholder="Ask about SOS, hospitals, reminders…" />
      <button id="hc-send">➤</button>
    </div>
  `;

  document.body.appendChild(fab);
  document.body.appendChild(win);

  // ── STATE ──
  const SYSTEM = `You are the HealthCare+ AI assistant, a helpful, empathetic healthcare support chatbot embedded in the HealthCare+ emergency healthcare app built for India. The app has 4 pages:

1. Home (index.html) — SOS emergency button, quick access grid, emergency numbers. Users can tap 108 (Ambulance) or 102 (National).
2. Hospitals (hospitals.html) — Lists nearby hospitals in India with address and phone.
3. My Profile (profile.html) — Medical profile: blood group, allergies, emergency contact, medical history.
4. Reminders (reminder.html) — Medicine reminder system with daily dose alerts.

Rules:
- Answer questions about the app features (SOS, hospitals, profile, reminders)
- Provide basic first-aid guidance for common situations
- India emergency numbers: 108 (Ambulance), 102 (National), 104 (Health helpline), 112 (Police/Emergency)
- Guide users to the correct page for their need
- Be warm, clear, concise — users may be stressed
- For serious/life-threatening emergencies, always say "Call 108 immediately" first
- Respond to both English and Hindi
- Keep replies to 2-4 sentences, action-oriented
- Never give specific medical diagnoses`;

  let history = JSON.parse(sessionStorage.getItem('hc_chatbot_history') || '[]');
  let busy = false;
  let opened = sessionStorage.getItem('hc_chatbot_opened') === 'true';

  function saveState() {
    sessionStorage.setItem('hc_chatbot_history', JSON.stringify(history));
    sessionStorage.setItem('hc_chatbot_opened', opened);
  }

  // ── INIT VISUALS ──
  if (opened) {
    win.classList.add('open');
    fab.innerHTML = '✕';
  }
  
  if (history.length > 0) {
    // Only render messages visually on load
    history.forEach(m => {
      const msgs = win.querySelector('#hc-messages');
      const wrap = document.createElement('div');
      wrap.className = 'hc-msg ' + (m.role === 'user' ? 'user' : 'bot');
      const av = document.createElement('div');
      av.className = 'hc-avatar';
      av.textContent = m.role === 'user' ? 'U' : '+';
      const bub = document.createElement('div');
      bub.className = 'hc-bubble';
      bub.innerHTML = m.content.replace(/\n/g, '<br>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      wrap.appendChild(av);
      wrap.appendChild(bub);
      msgs.appendChild(wrap);
      msgs.scrollTop = msgs.scrollHeight;
    });
  }

  // ── LOGIC ──
  function toggleChat() {
    opened = !opened;
    saveState();
    win.classList.toggle('open', opened);
    fab.innerHTML = opened ? '✕' : '🏥<div class="hc-badge">1</div>';
    if (opened && history.length === 0) {
      const initMsg = 'Hello! I\'m your HealthCare+ assistant 👋\n\nI can help with:\n• 🚨 SOS & emergency guidance\n• 🏥 Finding nearby hospitals\n• 💊 Medicine reminders\n• 👤 Medical profile\n\nFor life-threatening emergencies, call **108** immediately. How can I help?';
      addMsg('bot', initMsg);
      history.push({ role: 'assistant', content: initMsg });
      saveState();
    }
  }

  function addMsg(role, text) {
    const msgs = document.getElementById('hc-messages');
    const wrap = document.createElement('div');
    wrap.className = 'hc-msg ' + (role === 'user' ? 'user' : 'bot');
    const av = document.createElement('div');
    av.className = 'hc-avatar';
    av.textContent = role === 'user' ? 'U' : '+';
    const bub = document.createElement('div');
    bub.className = 'hc-bubble';
    bub.innerHTML = text.replace(/\n/g, '<br>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    wrap.appendChild(av);
    wrap.appendChild(bub);
    msgs.appendChild(wrap);
    msgs.scrollTop = msgs.scrollHeight;
    return bub;
  }

  function showTyping() {
    const msgs = document.getElementById('hc-messages');
    const wrap = document.createElement('div');
    wrap.className = 'hc-msg bot'; wrap.id = 'hc-typing';
    const av = document.createElement('div');
    av.className = 'hc-avatar'; av.textContent = '+';
    const bub = document.createElement('div');
    bub.className = 'hc-bubble';
    bub.innerHTML = '<span class="hc-dot"></span><span class="hc-dot"></span><span class="hc-dot"></span>';
    wrap.appendChild(av); wrap.appendChild(bub);
    msgs.appendChild(wrap);
    msgs.scrollTop = msgs.scrollHeight;
  }

  function removeTyping() {
    const t = document.getElementById('hc-typing');
    if (t) t.remove();
  }

  async function sendMessage() {
    if (busy) return;
    const input = document.getElementById('hc-input');
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    document.getElementById('hc-chips').style.display = 'none';
    addMsg('user', text);
    history.push({ role: 'user', content: text });
    saveState();
    busy = true;
    document.getElementById('hc-send').disabled = true;
    showTyping();
    try {
      // Check if there's a backend endpoint for AI responses
      const anthropicKey = window.ANTHROPIC_API_KEY || localStorage.getItem('anthropic_api_key');
      const geminiKey = window.GEMINI_API_KEY || localStorage.getItem('gemini_api_key');
      let reply = '';

      if (geminiKey) {
        // Use Gemini API if key is available
        const geminiHistory = history.map(msg => ({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.content }]
        }));
        
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${geminiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM }] },
            contents: geminiHistory
          })
        });
        const data = await res.json();
        reply = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      } else if (anthropicKey) {
        // Use Anthropic API if key is available
        const res = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': anthropicKey,
            'anthropic-version': '2023-06-01'
          },
          body: JSON.stringify({
            model: 'claude-3-5-sonnet-20240620',
            max_tokens: 1000,
            system: SYSTEM,
            messages: history
          })
        });
        const data = await res.json();
        reply = data.content?.map(b => b.type === 'text' ? b.text : '').join('') || '';
      } else {
        // Fallback: basic keyword-based responses with simulated human typing delay
        const fallbackReply = getBasicResponse(text);
        const words = fallbackReply.split(' ').length;
        const typingDelay = Math.min(Math.max(600, words * 35), 2000); 
        await new Promise(resolve => setTimeout(resolve, typingDelay));
        reply = fallbackReply;
      }

      removeTyping();
      addMsg('bot', reply || 'Sorry, I couldn\'t respond. For emergencies, call **108**.');
      history.push({ role: 'assistant', content: reply });
      saveState();
    } catch (e) {
      removeTyping();
      addMsg('bot', 'Connection error. For emergencies, call **108** immediately.');
    }
    busy = false;
    document.getElementById('hc-send').disabled = false;
  }

  function getBasicResponse(text) {
    const lower = text.toLowerCase().trim();
    
    // ── HUMAN-LIKE CONVERSATIONAL HANDLERS ──
    const greetings = ['hi', 'hello', 'hey', 'namaste', 'greetings', 'good morning', 'good evening', 'good afternoon'];
    if (greetings.includes(lower) || lower.match(/^(hi|hello|hey)\b/)) {
      const responses = [
        "Hello there! 👋 I'm your HealthCare+ assistant. I hope you're having a good day. How can I help you right now?",
        "Hi! 😊 I'm here and ready to help you with any healthcare needs. What's on your mind?",
        "Namaste! 🙏 I'm your virtual healthcare assistant. How can I support you today?"
      ];
      return responses[Math.floor(Math.random() * responses.length)];
    }
    
    if (lower.includes('how are you')) {
      return "I'm just a virtual assistant, but I'm doing great, thank you so much for asking! 💙 How are you feeling today? Let me know if you need any health-related help.";
    }
    
    if (lower.includes('who are you') || lower.includes('what are you') || lower.includes('your name')) {
      return "I'm the HealthCare+ AI assistant! 🏥 I'm an empathetic virtual helper built to guide you through emergencies, help you find hospitals, and keep track of your health. Think of me as your 24/7 digital health companion!";
    }
    
    if (lower.includes('thank you') || lower.includes('thanks') || lower.includes('thankyou')) {
      const thanksReplies = [
        "You're very welcome! 💙 Let me know if there's anything else I can do for you.",
        "Glad I could help! 😊 Stay safe and healthy.",
        "Anytime! I'm always here if you need me. Take care! 👋"
      ];
      return thanksReplies[Math.floor(Math.random() * thanksReplies.length)];
    }

    if (lower.includes('bye') || lower.includes('goodbye') || lower.includes('see ya')) {
      return "Take care! 👋 Remember, I'm always here if you need me. In case of an emergency, don't hesitate to call 108. Stay healthy!";
    }

    if ((lower.includes('i feel sick') || lower.includes('not feeling well') || lower.includes('i am sick') || lower.includes('headache')) && !lower.includes('severe')) {
      return "I'm so sorry to hear you're not feeling well. 🥺 Drink plenty of water and get some rest. If your symptoms feel serious, please don't hesitate to call a doctor or **108** for immediate help.";
    }

    if (lower.includes('joke') || lower.includes('funny')) {
      return "I usually take health very seriously, but here's a light one: Why did the computer go to the doctor? Because it had a virus! 😄 Seriously though, how can I help you today?";
    }

    // Check for serious health issues - PRIORITY
    if (lower.includes('chest pain') || lower.includes('chest tightness') || lower.includes('heart attack')) {
      return '🚨 **CHEST PAIN IS A MEDICAL EMERGENCY!**\n\n**IMMEDIATE ACTION:**\n1. **Call 108 immediately** - Don\'t delay\n2. Chew an aspirin if available (not allergic)\n3. Sit down and rest\n4. Loosen tight clothing\n5. Take deep breaths slowly\n6. Don\'t drive yourself - wait for ambulance\n\nEach minute matters. **Call 108 NOW!**';
    }
    if (lower.includes('difficulty breathing') || lower.includes('can\'t breathe')) {
      return '🚨 **BREATHING DIFFICULTY - SEEK HELP NOW!**\n\n**IMMEDIATE ACTION:**\n1. **Call 108 immediately**\n2. Sit upright\n3. Take slow, deep breaths\n4. Remove any restrictive clothing\n5. Stay calm - panic worsens breathing\n\n⚠️ **Don\'t wait. Call 108 NOW!**';
    }
    if (lower.includes('choking')) {
      return '🚨 **CHOKING EMERGENCY!**\n\n**If they cannot cough, speak, or breathe:**\n1. Give 5 back blows between the shoulder blades with the heel of your hand.\n2. Give 5 abdominal thrusts (Heimlich maneuver): stand behind, wrap arms around, place fist just above navel, and give quick upward thrusts.\n3. Alternate 5 back blows and 5 thrusts until the object is dislodged.\n\n**Call 108 immediately!**';
    }
    if (lower.includes('unconscious') || lower.includes('collapsed') || lower.includes('fainted') || lower.includes('unresponsive')) {
      return '🚨 **PERSON UNCONSCIOUS - EMERGENCY!**\n\n**IMMEDIATE ACTION:**\n1. **Call 108 immediately**\n2. Place person on back\n3. Check if breathing\n4. If not breathing: Start CPR (chest compressions)\n5. Clear airway of any obstructions\n6. Don\'t move them unless in danger\n\n**Call 108 RIGHT NOW!**';
    }
    if (lower.includes('severe bleeding') || lower.includes('bleeding wound') || lower.includes('won\'t stop bleeding') || lower.includes('bleeding')) {
      return '🚨 **BLEEDING FIRST AID!**\n\n**IMMEDIATE ACTION:**\n1. **Call 108 immediately** if bleeding is severe.\n2. Apply firm pressure with clean cloth\n3. Keep pressure for 10-15 minutes\n4. Elevate the wound above heart if possible\n5. Apply tourniquet above wound if needed (only for severe limb bleeding)\n6. Don\'t remove the cloth - pile more on top\n\n**Stay calm & keep pressure.**';
    }
    if (lower.includes('poisoning') || lower.includes('overdose') || lower.includes('swallowed') || lower.includes('accidental ingestion')) {
      return '🚨 **POISONING/OVERDOSE - CALL IMMEDIATELY!**\n\n**IMMEDIATE ACTION:**\n1. **Call 108 immediately**\n2. Tell them what was swallowed\n3. If conscious & alert: Give activated charcoal if available\n4. Don\'t induce vomiting\n5. Keep the poison container for reference\n6. Monitor breathing & consciousness\n\n**Call 108 & Poison Control NOW!**';
    }
    if (lower.includes('fever') || lower.includes('high temp') || lower.includes('temperature')) {
      return '**Fever First Aid 🌡️**\n\n**For a normal fever:**\n1. Rest and drink plenty of fluids (water, ORS, soup).\n2. Take a fever-reducing medicine (like paracetamol).\n3. Keep cool and avoid heavy blankets.\n\n🚨 **Call 108 or a doctor immediately if:**\n• Fever is > 103°F (39.4°C)\n• Accompanied by confusion, stiff neck, or seizures\n• Lasts for more than 3 days.';
    }
    if (lower.includes('severe headache') || lower.includes('worst headache') || lower.includes('headache with fever') || lower.includes('thunderclap headache')) {
      return '🚨 **SEVERE HEADACHE - GET HELP!**\n\n**Call 108 immediately if headache is:**\n• Worst pain of your life\n• Sudden & severe\n• With stiff neck, fever, confusion\n• With vision changes\n• After head injury\n\n**First aid:**\n1. Rest in quiet, dark room\n2. Apply hot/cold compress\n3. Drink water\n4. Take pain reliever if available\n\n**Call 108 for emergency headaches!**';
    }
    if (lower.includes('severe abdominal pain') || lower.includes('stomach pain with vomiting') || lower.includes('severe belly pain')) {
      return '**Severe Abdominal Pain 🤕**\n\n**Call 108 if pain is:**\n• Severe & sudden\n• With vomiting/high fever\n• After injury/fall\n• With difficulty breathing\n\n**First aid:**\n1. Rest & don\'t eat solid food\n2. Sip clear fluids\n3. Apply heating pad if cramping\n4. Avoid sudden movements\n5. Note: Location & type of pain\n\n**Seek medical help - **Call 108** if severe!**';
    }
    if (lower.includes('severe allergic reaction') || lower.includes('anaphylaxis') || lower.includes('difficulty swallowing') || lower.includes('throat closing')) {
      return '🚨 **SEVERE ALLERGIC REACTION - EMERGENCY!**\n\n**IMMEDIATE ACTION:**\n1. **Call 108 immediately**\n2. Use EpiPen if available\n3. Lie down with legs elevated\n4. Remove allergen source\n5. Take antihistamine if conscious\n6. Monitor breathing closely\n\n**This is life-threatening. Call 108 NOW!**';
    }
    if (lower.includes('stroke') || lower.includes('sudden weakness') || lower.includes('facial drooping') || lower.includes('slurred speech')) {
      return '🚨 **STROKE SIGNS - CALL 108 IMMEDIATELY!**\n\n**Signs of Stroke (FAST):**\n• **F**ace drooping - Check smile\n• **A**rm weakness - Lift arms\n• **S**peech difficulty - Repeat words\n• **T**ime to call - Every minute counts!\n\n**IMMEDIATE ACTION:**\n1. **Call 108 right now**\n2. Note the time symptom started\n3. Don\'t give food/water\n4. Keep person calm & lying down\n5. Have medical records ready\n\n**Minutes matter - Call 108 immediately!**';
    }
    if (lower.includes('burn') || lower.includes('chemical burn') || lower.includes('electrical burn')) {
      return '**Burns First Aid 🔥**\n\n**For small burns (< 3 inches):**\n1. Run cool water over it (10-20 min)\n2. Remove jewelry/tight clothing\n3. Apply aloe vera or burn cream\n4. Cover with sterile bandage\n\n**Call 108 immediately if:**\n• Large burn (> 3 inches)\n• On face, joints, genitals\n• Chemical or electrical burn\n• Severe pain or blistering\n\n**Serious burns need emergency care!**';
    }
    if (lower.includes('fracture') || lower.includes('broken bone') || lower.includes('bone break')) {
      return '**Fracture/Broken Bone 🦴**\n\n**First Aid:**\n1. Stop movement of injured area\n2. Apply ice pack (wrapped in cloth)\n3. Elevate if possible\n4. Use bandage/sling for support\n5. Take pain reliever\n\n**Get medical help (hospital/clinic) for:**\n• Severe pain or swelling\n• Visible deformity\n• Loss of movement\n• Numbness in area\n\n**Serious fractures: Call 108!**';
    }
    
    // ── NEWLY ADDED TRAINING TOPICS ──
    if (lower.includes('dog bite') || lower.includes('animal bite')) {
      return '**Dog/Animal Bite First Aid 🐕**\n\n1. Wash the wound immediately with soap and water for 15 minutes.\n2. Apply antibiotic cream and cover with a clean bandage.\n3. **Seek medical help immediately** - you may need Rabies and Tetanus vaccines.\n4. Do not bind the wound too tightly.\n\nAlways consult a doctor for animal bites!';
    }
    if (lower.includes('snake bite') || lower.includes('bitten by snake')) {
      return '🚨 **SNAKE BITE - EMERGENCY!**\n\n**IMMEDIATE ACTION:**\n1. **Call 108 immediately**\n2. Keep the person calm and completely still to slow venom spread.\n3. Keep the bitten area below the level of the heart.\n4. Remove tight clothing or jewelry near the bite.\n5. Do NOT cut the wound, attempt to suck the venom, or apply a tourniquet.\n6. Try to remember the snake\'s color/shape without getting closer.\n\n**Rush to the nearest hospital!**';
    }
    if (lower.includes('heat stroke') || lower.includes('sun stroke')) {
      return '🚨 **HEAT STROKE - MEDICAL EMERGENCY!**\n\n**Signs:** High body temp, hot/dry skin, confusion, fainting.\n\n**IMMEDIATE ACTION:**\n1. **Call 108 immediately**\n2. Move person to a cool, shaded area.\n3. Cool them rapidly: spray with cool water, apply ice packs to neck/armpits/groin.\n4. Do NOT give them fluids to drink if they are confused or unconscious.\n\n**Act fast to lower body temperature!**';
    }
    if (lower.includes('food poisoning') || lower.includes('stomach ache from food') || lower.includes('food infection')) {
      return '**Food Poisoning 🤢**\n\n1. Stay hydrated: drink water, ORS, or clear broths in small sips.\n2. Rest and avoid solid foods until vomiting ends.\n3. Do not take anti-diarrhea meds without consulting a doctor.\n\n**Call 108 or see a doctor if:**\n• You have high fever (>102°F)\n• Blood in stool\n• Severe dehydration (dry mouth, no urination)\n• Symptoms last more than 3 days.';
    }
    if (lower.includes('asthma attack') || lower.includes('asthma')) {
      return '🚨 **ASTHMA ATTACK**\n\n1. Sit the person upright - do not let them lie down.\n2. Help them use their reliever inhaler (e.g., Asthalin) with a spacer: 1 puff every 30-60 seconds, up to 10 puffs.\n3. Try to keep them calm.\n\n**Call 108 immediately if:**\n• They don\'t have their inhaler\n• They are not getting better after 10 puffs\n• They are struggling to breathe, talking in short words, or lips turn blue.';
    }
    if (lower.includes('nosebleed') || lower.includes('nose bleed')) {
      return '**Nosebleed First Aid 🩸**\n\n1. Sit upright and lean slightly FORWARD (not backward!).\n2. Pinch the soft part of your nose firmly against your face.\n3. Breathe through your mouth.\n4. Hold pressure for 10-15 minutes without letting go.\n5. Apply a cold compress to the bridge of your nose.\n\n**Seek emergency help if:** Bleeding is heavy, doesn\'t stop after 20 mins, or is caused by a head injury.';
    }

    // Regular feature queries
    if (lower.includes('hospital')) {
      return 'Looking for hospitals? Go to the **Hospitals** page to find nearby medical facilities in your area. Tap the Hospitals button on the home page!';
    }
    if (lower.includes('reminder') || lower.includes('medicine') || lower.includes('dose')) {
      return 'Need to track your medicines? Visit the **Medicine Reminder** page to set up daily dose alerts. Tap the Reminder button on the home page!';
    }
    if (lower.includes('profile') || lower.includes('blood') || lower.includes('allergy')) {
      return 'Your **Medical Profile** helps save your life in emergencies. Keep your blood group, allergies, and emergency contact updated. Visit the Profile page!';
    }
    if (lower.includes('sos') || lower.includes('emergency') || lower.includes('urgent')) {
      return 'For **life-threatening emergencies**, always call **108** (Ambulance) immediately. The SOS button on the home page can send your location to emergency contacts. Stay safe!';
    }
    if (lower.includes('108') || lower.includes('102') || lower.includes('emergency number')) {
      return 'India Emergency Numbers:\n• **108** - Ambulance (Medical)\n• **102** - Traffic\n• **104** - Health Helpline\n• **112** - Police/Emergency\n\nFor any life-threatening situation, call **108** immediately!';
    }
    
    // Default fallback with a bit more human touch AND INTERACTIVE CHIPS
    const fallbacks = [
      "I'm not completely sure I understood that. 🏥 You can tap one of the options below to get quick help:",
      "Hmm, I might need a bit more context. 🤔 Are you looking for any of these common topics?",
      "I'm still learning, so I didn't quite catch that. 😊 Would you like to select one of these options to let me know how I can assist?",
      "I'm here to help! Tap an option below to learn more:"
    ];
    
    const chipHtml = `<div class="hc-chips" style="padding: 12px 0 0; background: transparent; border: none; margin-bottom: -4px;"><button class="hc-chip" onclick="hcSendChip('Dog bite first aid')">🐕 Dog Bite</button><button class="hc-chip" onclick="hcSendChip('Snake bite first aid')">🐍 Snake Bite</button><button class="hc-chip" onclick="hcSendChip('Burns first aid')">🔥 Burns</button><button class="hc-chip" onclick="hcSendChip('Heat stroke')">☀️ Heat Stroke</button><button class="hc-chip" onclick="hcSendChip('First aid for bleeding')">🩸 Bleeding</button><button class="hc-chip" onclick="hcSendChip('Choking')">🗣️ Choking</button><button class="hc-chip" onclick="hcSendChip('Fever')">🌡️ Fever</button><button class="hc-chip" onclick="hcSendChip('Asthma attack')">🫁 Asthma</button><button class="hc-chip" onclick="hcSendChip('Food poisoning')">🤢 Food Poisoning</button></div>`;

    return fallbacks[Math.floor(Math.random() * fallbacks.length)] + chipHtml;
  }

  window.hcSendChip = function (text) {
    document.getElementById('hc-input').value = text;
    sendMessage();
  };

  // ── EVENTS ──
  fab.addEventListener('click', toggleChat);
  document.getElementById('hc-close').addEventListener('click', toggleChat);
  document.getElementById('hc-send').addEventListener('click', sendMessage);
  document.getElementById('hc-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') sendMessage();
  });
})();