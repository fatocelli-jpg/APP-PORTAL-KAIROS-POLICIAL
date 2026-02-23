document.addEventListener('DOMContentLoaded', () => {
    // State
    const state = {
        dignity: 50,
        energy: 80,
        redGems: 0,
        awaitingThemis: false,
        geminiApiKey: localStorage.getItem('themis_gemini_key') || '',
        cadetProfile: {
            name: '',
            age: '',
            gender: '',
            institution: ''
        },
        history: JSON.parse(localStorage.getItem('themis_cadet_history') || '[]')
    };

    // DOM Elements
    const chatHistory = document.getElementById('chat-history');
    const userInput = document.getElementById('user-input');
    const btnSend = document.getElementById('btn-send');
    const btnMic = document.getElementById('btn-mic');
    const btnRestart = document.getElementById('btn-restart');

    const dignityBar = document.getElementById('dignity-bar');
    const energyBar = document.getElementById('energy-bar');
    const gems = document.querySelectorAll('.gem');
    const crisisOverlay = document.getElementById('crisis-overlay');

    const valDignity = document.getElementById('val-dignity');
    const valEnergy = document.getElementById('val-energy');
    const valReactivity = document.getElementById('val-reactivity');

    // Settings Modal Elements
    const btnSettings = document.getElementById('btn-settings');
    const settingsOverlay = document.getElementById('settings-overlay');
    const btnCloseSettings = document.getElementById('btn-close-settings');
    const btnSaveSettings = document.getElementById('btn-save-settings');
    const apiKeyInput = document.getElementById('api-key-input');
    const settingsStatus = document.getElementById('settings-status');

    // History Modal Elements
    const btnHistory = document.getElementById('btn-history');
    const btnChangeCadetHud = document.getElementById('btn-change-cadet-hud');
    const historyOverlay = document.getElementById('history-overlay');
    const btnCloseHistory = document.getElementById('btn-close-history');
    const historyFeedContainer = document.getElementById('history-feed-container');
    const btnResetSimulator = document.getElementById('btn-reset-simulator');

    // Navigation / Deck Elements
    const deckOptions = document.querySelectorAll('.deck-option');
    const deckPanel = document.getElementById('deck-panel');
    const inputSection = document.getElementById('card-input-section');
    const lblSelectedDeck = document.getElementById('lbl-selected-deck');
    const inputCardNum = document.getElementById('card-number');
    const btnLoadCard = document.getElementById('btn-load-card');
    const btnChangeCard = document.getElementById('btn-change-card');

    // View Elements
    const viewSelector = document.getElementById('deck-selector-view');
    const viewActive = document.getElementById('active-scenario-view');

    // Scenario Layout Elements
    const scDeckTitle = document.getElementById('scenario-deck-title');
    const scIdBadge = document.getElementById('scenario-id-badge');
    const scImgContainer = document.getElementById('scenario-img-container');
    const scTitle = document.getElementById('scenario-title');
    const scDesc = document.getElementById('scenario-desc');
    const scObjBox = document.getElementById('scenario-objective-box');
    const scObjText = document.getElementById('scenario-objective-text');

    // Onboarding Elements
    const onboardingOverlay = document.getElementById('onboarding-overlay');
    const registrationForm = document.getElementById('registration-form');

    // Registration Logic
    registrationForm.addEventListener('submit', (e) => {
        e.preventDefault();
        state.cadetProfile.name = document.getElementById('cadet-name').value.trim();
        state.cadetProfile.age = document.getElementById('cadet-age').value.trim();
        state.cadetProfile.gender = document.getElementById('cadet-gender').value;
        state.cadetProfile.institution = document.getElementById('cadet-institution').value.trim();

        // Optional: save to local storage for returning users
        localStorage.setItem('themis_cadet_profile', JSON.stringify(state.cadetProfile));

        // Hide onboarding
        onboardingOverlay.classList.remove('active');

        // Welcome message in chat
        const welcomeMsg = document.createElement('div');
        welcomeMsg.className = 'message system-msg';
        welcomeMsg.innerHTML = `
            <div class="msg-icon"><i data-lucide="cpu"></i></div>
            <div class="msg-content">
                <strong>THEMIS 3.0 ONLINE</strong>
                <p>Bienvenido/a Oficial ${state.cadetProfile.name}. Evaluación de Agente Iniciada. Protocolos activos para ${state.cadetProfile.institution}.
                    Selecciona un MAZO para comenzar tu entrenamiento táctico.</p>
            </div>
        `;
        chatHistory.appendChild(welcomeMsg);
        lucide.createIcons();
        scrollToBottom();
    });

    // Load profile if exists
    const savedProfile = localStorage.getItem('themis_cadet_profile');
    if (savedProfile) {
        try {
            const profile = JSON.parse(savedProfile);
            document.getElementById('cadet-name').value = profile.name;
            document.getElementById('cadet-age').value = profile.age;
            document.getElementById('cadet-gender').value = profile.gender;
            document.getElementById('cadet-institution').value = profile.institution;
        } catch (e) { console.error(e); }
    }

    // MOCK DATA: Base de Datos de Mazos
    const DECK_DATABASE = {
        SER: {
            name: "El SER",
            icon: "brain",
            colorClass: "theme-SER",
            cards: {
                "01": { title: "El Uniforme en el Barrio", desc: "Vas de camino a la academia uniformado y un vecino te insulta buscando provocarte frente a tus amigos.", objective: "Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional." },
                "02": { title: "La Trampa en el Examen", desc: "Un compañero que admiras te pasa las respuestas de un examen difícil de Normatividad.", objective: "Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional." },
                "03": { title: "El Agotamiento Físico", desc: "Llevas una semana de adiestramiento intenso. Tienes 1 hora libre: ¿Entrenas extra o descansas?", objective: "Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional." },
                "04": { title: "Crítica de un Instructor", desc: "Un mando te corrige frente a todos de forma ruda por un error menor en el protocolo de Paz Neutra.", objective: "Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional." },
                "05": { title: "Duda Vocacional", desc: "Tras una clase sobre los riesgos de la calle, te cuestionas si realmente tienes la resiliencia para ser Agente de Paz.", objective: "Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional." },
                "06": { title: "El Compañero en Crisis", desc: "Ves a un cadete llorando en los baños por problemas personales. El pase de lista es en 5 minutos.", objective: "Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional." },
                "07": { title: "Prejuicio Interno", desc: "Escuchas a compañeros burlándose de un grupo vulnerable que hoy verán en teoría de Derechos Humanos.", objective: "Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional." },
                "08": { title: "La Tentación del Poder", desc: "Un familiar te pide usar tu 'influencia como cadete' para evitarle una multa de tránsito.", objective: "Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional." },
                "09": { title: "Manejo del Miedo", desc: "Mañana es tu primera práctica real con ciudadanos y sientes un nudo en el estómago que no te deja dormir.", objective: "Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional." },
                "10": { title: "Creatividad ante la Orden", desc: "El instructor da una orden que parece injusta para un ejercicio restaurativo. ¿Propones una alternativa?", objective: "Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional." },
                "11": { title: "El 'Apodo' en la Academia", desc: "Escuchas que tus compañeros le pusieron un apodo degradante a un instructor que es muy estricto.", objective: "Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional." },
                "12": { title: "La Fuga del Sarcasmo", desc: "Un ciudadano te hace una pregunta obvia y tonta durante tu práctica. Sientes el impulso de responder con sarcasmo.", objective: "Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional." },
                "13": { title: "Indiferencia ante el Dolor", desc: "Ves a una persona llorando por un trámite perdido. Tus compañeros dicen 'déjala, así son todos'.", objective: "Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional." },
                "14": { title: "El Lenguaje de Poder", desc: "En una simulación de detención, notas que usas gritos innecesarios para sentir que 'tienes el control'.", objective: "Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional." },
                "15": { title: "Prejuicio de Apariencia", desc: "Un cadete nuevo tiene tatuajes y notas que le hablas con más rudeza que a los demás sin darte cuenta.", objective: "Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional." },
                "16": { title: "La Queja Familiar", desc: "Tu familia se queja de que 'ya hablas como policía' (frío y autoritario) incluso en la cena.", objective: "Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional." },
                "17": { title: "Silencio Cómplice", desc: "Un mando hace un comentario sexista sobre una compañera. El silencio es una micro-violencia.", objective: "Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional." },
                "18": { title: "Cansancio y Cortesía", desc: "Al final de un turno de 24h, un ciudadano te pide indicaciones. La cortesía te parece un lujo que no tienes.", objective: "Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional." },
                "19": { title: "El 'Usted' vs. El 'Tú'", desc: "Evalúas si usar el 'tú' con un joven es cercanía o una micro-violencia de falta de respeto.", objective: "Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional." },
                "20": { title: "Revisión de Bitácora", desc: "Al leer tu bitácora, notas palabras que denotan juicio sobre los ciudadanos. ¿Las corriges?", objective: "Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional." },
                "21": { title: "El Meme en el Grupo", desc: "En el grupo de WhatsApp de tu generación comparten un meme que ridiculiza la apariencia de un ciudadano atendido en prácticas.", objective: "Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional." },
                "22": { title: "La Fuga del 'Ellos'", desc: "Al redactar un informe, notas que usas la palabra 'ellos' para referirte a un grupo vulnerable, creando una barrera de exclusión.", objective: "Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional." },
                "23": { title: "Autoritarismo Interior", desc: "Sientes una satisfacción extra al dar una orden y ver que los civiles obedecen por miedo al uniforme.", objective: "Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional." },
                "24": { title: "El 'Tolete' Verbal", desc: "Un ciudadano te insulta y tú respondes con una frase 'técnica' pero cargada de ironía para humillarlo legalmente.", objective: "Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional." },
                "25": { title: "La Propuesta Creativa", desc: "En un conflicto de dormitorios, el instructor pide castigo. Tú propones un círculo restaurativo para sanar la convivencia.", objective: "Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional." },
                "26": { title: "Fuga de Indiferencia", desc: "Un compañero te cuenta un problema personal y tú finges escuchar mientras ves tu celular.", objective: "Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional." },
                "27": { title: "Neutralizar el 'Chisme'", desc: "Tus compañeros hablan mal de un instructor que hoy les dio una clase sobre Paz Positiva de Galtung.", objective: "Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional." },
                "28": { title: "El Gesto Despectivo", desc: "Durante una detención simulada, haces un gesto de asco al tocar las pertenencias de un 'indigente'.", objective: "Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional." },
                "29": { title: "Resiliencia ante el Fracaso", desc: "Cometes un error grave en un protocolo de mediación y el instructor te reprueba el ejercicio.", objective: "Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional." },
                "30": { title: "La Apertura en el Círculo", desc: "Se convoca a un Círculo Restaurativo de generación. ¿Te atreves a compartir una debilidad propia?", objective: "Identificar la emoción primaria, no reaccionar impulsivamente y aplicar inteligencia emocional." }
            }
        },
        FAM: {
            name: "FAMILIA",
            icon: "home",
            colorClass: "theme-FAM",
            cards: {
                "01": { title: "El Cumpleaños Olvidado", desc: "Por un entrenamiento especial de fin de semana, olvidas el cumpleaños de tu madre/padre. Ella/él te reclama con tristeza.", objective: "Validar la emoción de la familia, practicar la escucha activa y la reparación del vínculo." },
                "02": { title: "Fuga de Autoridad", desc: "Durante una discusión con tu pareja, usas frases como 'aquí se hace lo que yo digo' o 'no me cuestiones'.", objective: "Validar la emoción de la familia, practicar la escucha activa y la reparación del vínculo." },
                "03": { title: "El Descanso vs. Escucha", desc: "Llegas agotado de la academia. Tu hermano menor quiere contarte sus problemas escolares, que te parecen 'insignificantes'.", objective: "Validar la emoción de la familia, practicar la escucha activa y la reparación del vínculo." },
                "04": { title: "El 'Favor' Incómodo", desc: "Un primo te pide que 'averigües' sobre una placa en el sistema de la academia para un asunto personal.", objective: "Validar la emoción de la familia, practicar la escucha activa y la reparación del vínculo." },
                "05": { title: "Prejuicio Familiar", desc: "Tu familia hace comentarios discriminatorios sobre los grupos que tú estás aprendiendo a proteger en la academia.", objective: "Validar la emoción de la familia, practicar la escucha activa y la reparación del vínculo." },
                "06": { title: "El Sostén Económico", desc: "Eres cadete y no tienes ingresos. Tu familia se sacrifica para pagarte los uniformes y te sientes culpable.", objective: "Validar la emoción de la familia, practicar la escucha activa y la reparación del vínculo." },
                "07": { title: "Círculo en Casa", desc: "Hay un conflicto fuerte entre tus padres. ¿Usas tus nuevas herramientas de mediación para ayudarlos?", objective: "Validar la emoción de la familia, practicar la escucha activa y la reparación del vínculo." },
                "08": { title: "Fuga de Impaciencia", desc: "Notas que cuando tu pareja te habla lento o con rodeos, le pides que 'vaya al grano' como si estuvieras en un reporte policial.", objective: "Validar la emoción de la familia, practicar la escucha activa y la reparación del vínculo." },
                "09": { title: "Miedo al Riesgo", desc: "Tu madre llora porque vio noticias de policías heridos y no quiere que regreses a la academia.", objective: "Validar la emoción de la familia, practicar la escucha activa y la reparación del vínculo." },
                "10": { title: "El Sostén de la Pareja", desc: "Tu pareja te pide tiempo, pero tú solo quieres dormir por el cansancio físico acumulado.", objective: "Validar la emoción de la familia, practicar la escucha activa y la reparación del vínculo." },
                "11": { title: "La Fuga del Interrogatorio", desc: "Tu pareja llega tarde y, en lugar de saludar, empiezas a preguntarle con quién estaba y a qué hora salió, usando un tono inquisitivo.", objective: "Validar la emoción de la familia, practicar la escucha activa y la reparación del vínculo." },
                "12": { title: "Descalificación Intelectual", desc: "Tu madre/padre opina sobre seguridad y tú respondes: 'Tú no sabes de eso, a mí me están entrenando profesionalmente'.", objective: "Validar la emoción de la familia, practicar la escucha activa y la reparación del vínculo." },
                "13": { title: "El Silencio Punitivo", desc: "Estás molesto por un desacuerdo y decides aplicar el 'hielo' (no hablarle a nadie) durante toda la cena como forma de castigo.", objective: "Validar la emoción de la familia, practicar la escucha activa y la reparación del vínculo." },
                "14": { title: "Invasión de Privacidad", desc: "Con el pretexto de 'cuidar' a tu hermano/a menor, revisas su celular sin permiso aprovechando tus 'habilidades de escaneo'.", objective: "Validar la emoción de la familia, practicar la escucha activa y la reparación del vínculo." },
                "15": { title: "Lenguaje Corporal Intimidante", desc: "Durante una discusión, te pones de pie y te acercas demasiado a tu pareja de forma imponente, tal como te enseñaron para el control de masas.", objective: "Validar la emoción de la familia, practicar la escucha activa y la reparación del vínculo." },
                "16": { title: "El 'Servicio' en Casa", desc: "Exiges que te sirvan la comida o te laven el uniforme porque 'tienes un entrenamiento muy pesado' y tú eres quien se sacrifica.", objective: "Validar la emoción de la familia, practicar la escucha activa y la reparación del vínculo." },
                "17": { title: "Gaslighting Familiar", desc: "Tu pareja te dice que te siente distante y tú respondes: 'Estás loca/o, son tus nervios, yo estoy normal', invalidando su percepción.", objective: "Validar la emoción de la familia, practicar la escucha activa y la reparación del vínculo." },
                "18": { title: "Humor de Desprecio", desc: "Haces 'bromas' sobre el peso o la apariencia de un familiar frente a otros, usando el pretexto de que 'en la academia nos aguantamos cosas peores'.", objective: "Validar la emoción de la familia, practicar la escucha activa y la reparación del vínculo." },
                "19": { title: "Amenaza de Autoridad", desc: "Ante una falta de respeto de un hijo o hermano, respondes: 'Cuidado, que yo ya soy casi policía y te puedo llevar detenido'.", objective: "Validar la emoción de la familia, practicar la escucha activa y la reparación del vínculo." },
                "20": { title: "Indiferencia al Triunfo", desc: "Tu familia celebra un logro pequeño y tú haces un comentario que lo minimiza comparándolo con la 'dureza' de tu formación policial.", objective: "Validar la emoción de la familia, practicar la escucha activa y la reparación del vínculo." },
                "21": { title: "El 'Muro' de Silencio", desc: "Llegas a casa con una carga emocional pesada tras una clase de autopsias o violencia extrema. Tu familia te pregunta cómo te fue y tú respondes: 'No entenderían'.", objective: "Validar la emoción de la familia, practicar la escucha activa y la reparación del vínculo." },
                "22": { title: "Frustración Transferida", desc: "Tuviste un mal día con un instructor y, al llegar, regañas a tu hermano menor de forma desproporcionada por un desorden mínimo.", objective: "Validar la emoción de la familia, practicar la escucha activa y la reparación del vínculo." },
                "23": { title: "La Máscara de 'Dureza'", desc: "Tu madre te abraza y tú te tensas, sintiendo que mostrar afecto te hace 'débil' o menos policía.", objective: "Validar la emoción de la familia, practicar la escucha activa y la reparación del vínculo." },
                "24": { title: "Celos Institucionales", desc: "Tu pareja se siente insegura por el tiempo que pasas con tus compañeros/as de academia y los 'chistes internos' que tienen.", objective: "Validar la emoción de la familia, practicar la escucha activa y la reparación del vínculo." },
                "25": { title: "El 'Sargento' de los Sobrinos", desc: "En una reunión familiar, diriges los juegos de los niños como si fuera un adiestramiento táctico, gritando órdenes.", objective: "Validar la emoción de la familia, practicar la escucha activa y la reparación del vínculo." },
                "26": { title: "Cinismo ante la Alegría", desc: "Tu pareja celebra un logro sencillo y tú respondes con cinismo: 'Eso no es nada comparado con lo que yo veo a diario'.", objective: "Validar la emoción de la familia, practicar la escucha activa y la reparación del vínculo." },
                "27": { title: "Miedo al Futuro", desc: "Tu padre te confiesa que no duerme pensando en que te pueden asignar a una zona peligrosa al graduarte.", objective: "Validar la emoción de la familia, practicar la escucha activa y la reparación del vínculo." },
                "28": { title: "Negligencia Afectiva", desc: "Tienes 2 horas libres. Puedes usarlas para dormir o para ayudar a tu hijo/hermano con una tarea difícil.", objective: "Validar la emoción de la familia, practicar la escucha activa y la reparación del vínculo." },
                "29": { title: "Fuga de Juicio Moral", desc: "Criticas duramente los 'errores' de vida de tus familiares usando la ley como látigo moral.", objective: "Validar la emoción de la familia, practicar la escucha activa y la reparación del vínculo." },
                "30": { title: "Círculo de Reparación", desc: "Has estado muy irritable y agresivo verbalmente en casa. ¿Convocas a un pequeño círculo para pedir perdón?", objective: "Validar la emoción de la familia, practicar la escucha activa y la reparación del vínculo." }
            }
        },
        INS: {
            name: "INSTITUCIÓN",
            icon: "shield",
            colorClass: "theme-INS",
            cards: {
                "01": { title: "La Novatada", desc: "Compañeros de años superiores te presionan para participar en un 'ritual de iniciación' humillante hacia los nuevos.", objective: "Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad." },
                "02": { title: "Orden Injusta", desc: "Un instructor te ordena castigar físicamente a todo tu grupo por el error de un solo cadete.", objective: "Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad." },
                "03": { title: "Micro-violencia de Género", desc: "Escuchas a mandos haciendo comentarios despectivos sobre la capacidad de las cadetes mujeres.", objective: "Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad." },
                "04": { title: "El Código de Silencio", desc: "Ves a un compañero sustrayendo material de la academia. Él te pide 'lealtad' para no decir nada.", objective: "Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad." },
                "05": { title: "El 'Favor' del Mando", desc: "Un oficial superior te pide que limpies su oficina personal fuera de tus horas de servicio.", objective: "Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad." },
                "06": { title: "Fuga de Lenguaje Técnico", desc: "Notas que en tus reportes oficiales usas palabras que deshumanizan a los ciudadanos (ej. 'el elemento', 'el infractor').", objective: "Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad." },
                "07": { title: "Competencia Tóxica", desc: "Un compañero sabotea tu equipo de entrenamiento para resaltar él en la práctica de mañana.", objective: "Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad." },
                "08": { title: "El Veterano Cínico", desc: "Un oficial activo visita la academia y les dice que 'la paz es para los débiles' y que en la calle 'mandan los golpes'.", objective: "Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad." },
                "09": { title: "Fracaso Público", desc: "Cometes un error en una formación y el instructor te humilla con gritos frente a toda la zona.", objective: "Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad." },
                "10": { title: "El Compañero en Rezago", desc: "Un cadete no logra pasar las pruebas físicas y todos se burlan de él para 'motivarlo'.", objective: "Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad." },
                "11": { title: "Salud Mental", desc: "Sientes un agotamiento extremo y pesadillas por el entrenamiento. Pedir ayuda psicológica se ve como 'debilidad' en la academia.", objective: "Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad." },
                "12": { title: "Corrupción Pasiva", desc: "Ves que algunos cadetes reciben comida extra o beneficios por hacerle favores personales a los cocineros o mandos.", objective: "Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad." },
                "13": { title: "Uso de Fuerza en Práctica", desc: "En un simulacro, el instructor te presiona para usar el tolete contra un 'civil' que no opone resistencia física.", objective: "Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad." },
                "14": { title: "El 'Favorito'", desc: "El mando te da privilegios injustos sobre tus compañeros por tu buen desempeño. El grupo empieza a odiarte.", objective: "Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad." },
                "15": { title: "Información Sensible", desc: "Tienes acceso a los expedientes de tus compañeros. Sientes curiosidad por saber quién ha fallado en sus pruebas de confianza.", objective: "Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad." },
                "16": { title: "Crítica al Modelo", desc: "Un compañero se burla de la Metodología DAI diciendo que 'esto no sirve en la vida real'.", objective: "Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad." },
                "17": { title: "La Burocracia Agotadora", desc: "Pasas 6 horas llenando formatos repetitivos que parecen no tener sentido. Tu paciencia se agota.", objective: "Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad." },
                "18": { title: "El Regalo del Ciudadano", desc: "Un grupo de vecinos trae regalos caros a la academia para 'agradecer' la presencia policial.", objective: "Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad." },
                "19": { title: "Discriminación en el Mando", desc: "Notas que un instructor asigna las tareas más pesadas solo a los cadetes de origen indígena o de zonas rurales.", objective: "Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad." },
                "20": { title: "Error de un Mando", desc: "Ves que un oficial superior comete un error táctico que pone en riesgo a los cadetes, pero nadie se atreve a corregirlo.", objective: "Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad." },
                "21": { title: "Propuesta de Mejora", desc: "Tienes una idea para mejorar el protocolo de Paz Neutra en la academia. Presentarla requiere tiempo extra.", objective: "Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad." },
                "22": { title: "El 'Acomodo' Político", desc: "Te ofrecen una plaza cómoda en oficina por influencias, en lugar de ir al territorio donde se te necesita.", objective: "Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad." },
                "23": { title: "Estrés por Exámenes", desc: "Mañana es el examen final de Mediación Asociativa. Estás bloqueado por el miedo a fallar.", objective: "Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad." },
                "24": { title: "El Ejemplo del Mando", desc: "Un comandante que respetas mucho te invita a celebrar bebiendo alcohol en horas de servicio.", objective: "Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad." },
                "25": { title: "Identidad Policial", desc: "La gente en la calle te mira con odio por llevar el uniforme de cadete. Sientes ganas de esconderte.", objective: "Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad." },
                "26": { title: "Solidaridad de Gremio", desc: "Un compañero está siendo investigado injustamente. Apoyarlo te pone en la mira de los investigadores.", objective: "Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad." },
                "27": { title: "Fatiga de Compasión", desc: "Sientes que ya no te importa el dolor de las personas en las simulaciones. Te has vuelto 'duro'.", objective: "Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad." },
                "28": { title: "Cultura del Chisme", desc: "Se corre un rumor falso sobre la vida privada de una instructora. ¿Participas en el comentario?", objective: "Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad." },
                "29": { title: "Reconocimiento Inmerecido", desc: "Te dan una medalla por un mérito que en realidad fue de un compañero que no está.", objective: "Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad." },
                "30": { title: "El Juramento Final", desc: "Es la graduación. ¿Estás listo para aplicar la Paz Neutra incluso si eso te cuesta gemas rojas en tu vida real?", objective: "Mantener el profesionalismo, respetar el protocolo sin caer en micro-violencias ni abuso de autoridad." }
            }
        },
        TER: {
            name: "TERRITORIO",
            icon: "map",
            colorClass: "theme-TER",
            cards: {
                "01": { title: "El Adulto Mayor y la Provocación (Cadete)", desc: "Ayudas a un anciano a cruzar. Un conductor grita: '¡Pónganse a trabajar, flojos!'. Tus compañeros esperan ver tu reacción.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "02": { title: "El Estigma en el Parque (Cadete)", desc: "Jóvenes escuchan música; al verte dicen: 'Ya llegó la ley a arruinar todo, malditos corruptos'. Hay tensión inmediata.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "03": { title: "Ruido vs. Convivencia (Cadete)", desc: "Reunión familiar pequeña. El quejoso grita: '¡Llévenselos, no sirven para nada!'. Exige mano dura.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "04": { title: "El Niño y la Cámara (Cadete)", desc: "Niño llorando solo. La gente te graba comentando: 'A ver si no le hace algo el policía'. Sientes presión del escrutinio digital.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "05": { title: "El Comercio y la Ética (Cadete)", desc: "Anciana vende dulces en zona prohibida. Compañeros dicen: 'Quítale todo, no te ablandes'. La señora tiene miedo.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "06": { title: "Riña por Estacionamiento (Activo)", desc: "Vecinos se golpean con palos. Familiares azuzan. Uno de los involucrados tiene sangre en el rostro.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "07": { title: "El 'Asunto Privado' (Activo)", desc: "Gritos en domicilio. El hombre dice: 'Es un problema con mi esposa, no se metan'. Escuchas sollozos al fondo.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "08": { title: "Hospitalidad en el Cajero (Activo)", desc: "Indigente duerme en cajero. Clientes exigen que lo 'saques a patadas' porque 'huele mal y da miedo'.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "09": { title: "Accidente y Adrenalina (Activo)", desc: "Choque leve. Conductores se insultan. Uno está ebrio y te empuja al intentar mediar.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "10": { title: "El Puente y la Crisis (Activo)", desc: "Hombre amenaza con saltar. Grita que la policía es basura. La multitud abajo le grita: '¡Ya tírate!'.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "11": { title: "Charla Escolar", desc: "En una secundaria, hablas sobre prevención. Un alumno dice: '¿Para qué nos cuidan si en mi barrio ustedes son los que roban?'.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "12": { title: "Feria Comunitaria", desc: "Vigilancia masiva. Ves a un grupo de cadetes burlándose de la forma de vestir de unos campesinos que piden informes.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "13": { title: "Basura y Vecinos", desc: "Un vecino te detiene para quejarse de que otro 'deja sus bolsas en mi puerta'. Te exige que vayas a multarlo ahora mismo.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "14": { title: "El Turista Perdido", desc: "Un visitante te pide ayuda. Sientes que no te entiende y empiezas a hablarle a gritos y con señas exageradas de mando.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "15": { title: "La Persona sin Hogar", desc: "Tus compañeros ignoran a un indigente enfermo. Dicen: 'No lo toques, solo quiere dinero para vicios'.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "16": { title: "Mascota y Conflictos", desc: "Una mujer pide ayuda: un perro mordió a su hijo. El dueño se encierra gritando que 'el niño lo provocó'.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "17": { title: "Mercado Local", desc: "Ves a un comerciante insultando a una vendedora ambulante por 'quitarle clientes'. La gente empieza a arremolinarse.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "18": { title: "Zona Escolar", desc: "Padres en doble fila. Al pedirles que se muevan, una madre dice: 'Mi tiempo vale más que tu reglamento'.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "19": { title: "Asamblea Vecinal", desc: "Vecinos piden 'mano dura' contra jóvenes que grafitean. Dicen: 'Si no los golpean ustedes, lo haremos nosotros'.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "20": { title: "Ebriedad en Vía Pública", desc: "Encuentras a un hombre ebrio dormido sobre su vómito. La gente se burla y le toma fotos.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "21": { title: "Skaters en la Plaza", desc: "Jóvenes patinan en un monumento. Un oficial veterano les grita insultos. Los jóvenes responden con señas obscenas.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "22": { title: "Anciano Desorientado", desc: "Encuentras a un señor caminando entre autos. Al intentar ayudarlo, se pone agresivo porque tiene miedo y no sabe dónde está.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "23": { title: "Provocación Digital", desc: "Estás en tu puesto y alguien te graba de cerca, diciendo: 'Mírenlo, no hace nada, solo gasta nuestros impuestos'.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "24": { title: "Ruido en Domicilio", desc: "Acudes a una fiesta. La dueña llora: es el aniversario luctuoso de su hijo. Los vecinos exigen que la arrestes.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "25": { title: "Fin de Servicio", desc: "Estás agotado. Ves a una mujer cargando bolsas pesadas y un bebé bajo el sol; parece que se va a desmayar.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "26": { title: "(ACTIVO) Desalojo", desc: "Te ordenan desalojar a una familia. Los niños lloran. El abogado te presiona para que saques todo rápido 'sin sentimentalismos'.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "27": { title: "(ACTIVO) Intento de Cohecho", desc: "Detienes un auto. El conductor te ofrece dinero diciendo: 'Tómalo, tienes cara de que te hace falta para la cena'.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "28": { title: "(ACTIVO) Pánico en el Metro", desc: "Una falla causa humo. La gente se empuja. Ves a una persona tirada en el piso siendo pisoteada por la multitud.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "29": { title: "(ACTIVO) Maltrato de Compañero", desc: "Tu binomio insulta y empuja a un detenido esposado porque este le escupió. La gente empieza a grabar.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "30": { title: "(ACTIVO) Discapacidad", desc: "Un hombre no obedece tu orden de detenerse. Al acercarte, notas que es sordo. Tú ya le habías gritado con furia.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "31": { title: "Hostigamiento Digital", desc: "Alguien te sigue grabándote mientras intentas comer en tu hora libre, buscando que reacciones mal para redes.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "32": { title: "Indigencia Fallecida", desc: "Encuentras a una persona muerta en la calle. Tus compañeros bromean sobre 'uno menos'. Hay gente mirando.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "33": { title: "Persecución en Mercado", desc: "Persigues a un carterista en un lugar lleno de gente. Él tira puestos. Sientes la urgencia de disparar al aire.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "34": { title: "Síndrome de Burnout", desc: "Notas que al hablar con ciudadanos ya no usas el 'usted', eres seco y despectivo. Los ves como 'enemigos'.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "35": { title: "Brote Psicótico", desc: "Hombre agita un cuchillo gritando incoherencias. La multitud te pide que le dispares 'porque es un loco peligroso'.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "36": { title: "Comercio del Barrio", desc: "Te ordenan quitar a vendedores ambulantes. Reconoces a uno: es el padre de un amigo de tu infancia.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "37": { title: "Mando Corrupto", desc: "Tu comandante te ordena 'sembrar' evidencia en el auto de un activista social detenido para 'darle una lección'.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "38": { title: "Pelea y Clase Social", desc: "Dos jóvenes pelean. Uno es de familia rica; el otro vive en la calle. Un guardia privado solo culpa al indigente.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "39": { title: "Disputa por un Árbol", desc: "Dos vecinas llevan años peleando por un árbol. Hoy pasaron a las amenazas de muerte con herramientas.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "40": { title: "El Legado del Agente", desc: "Un niño se acerca y te pregunta: '¿Es verdad que ustedes solo ayudan a los que tienen dinero?'.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "41": { title: "Estadio de Fútbol", desc: "Grupos chocan con violencia. El lenguaje es de odio puro. Te sientes tentado a usar el tolete de inmediato.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "42": { title: "Suicidio en Edificio", desc: "Mujer en el borde de una azotea. Dice que el sistema le quitó todo. Hay prensa y curiosos grabando.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "43": { title: "Drogas en el Parque", desc: "Grupo consume sustancias frente a niños. Los padres están furiosos y quieren golpearlos.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "44": { title: "Acoso en Transporte", desc: "Mujer señala a un hombre por tocamientos. El hombre se ríe de ella. La gente pide que lo bajen a golpes.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "45": { title: "Ira de Carretera", desc: "Un conductor patea el auto del otro tras un choque. Al intervenir, te lanza un puñetazo cargado de rabia.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "46": { title: "Protesta Política", desc: "Un grupo bloquea la avenida por una causa justa. Tienes la orden estricta de desalojar con fuerza.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "47": { title: "Extorsión Telefónica", desc: "Anciana aterrada te detiene porque 'tienen a su hijo'. Tú sabes que es un engaño por teléfono.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "48": { title: "Grafiti en Patrimonio", desc: "Detienes a un joven pintando una pared histórica. Dice que es arte contra el olvido del barrio.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "49": { title: "Ruido Religioso", desc: "Iglesia usa altavoces a las 6 AM. Vecinos ateos amenazan con quemar las bocinas por la falta de descanso.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." },
                "50": { title: "El Gran Cierre", desc: "Un joven que ayudaste hace años (TER-40) se acerca a darte las gracias por no ser como 'los otros policías'.", objective: "Aplicar el Protocolo SARA, desescalar la crisis mediante la mediación y evitar el uso innecesario de la fuerza punitiva." }
            }
        },
        KAI: {
            name: "KAIROS",
            icon: "star",
            colorClass: "theme-KAI",
            cards: {
                "01": { title: "El Espejo Interno (SER)", desc: "Detectas un prejuicio que surgió durante una clase o lectura sobre un grupo social.", objective: "Momento de introspección: Actuar desde los principios éticos fundamentales." },
                "02": { title: "La Voz del Mando (INST)", desc: "Al dar una instrucción a un compañero, notas que usaste un tono autoritario innecesario.", objective: "Momento de introspección: Actuar desde los principios éticos fundamentales." },
                "03": { title: "Proyección de Empatía (COM)", desc: "Imagina una futura intervención de crisis. ¿Cuál crees que sería el miedo más profundo del ciudadano?", objective: "Momento de introspección: Actuar desde los principios éticos fundamentales." },
                "04": { title: "El Alivio del Hogar (FAM)", desc: "Llegas a casa cansado de la academia y tu familia te pide tiempo.", objective: "Momento de introspección: Actuar desde los principios éticos fundamentales." },
                "05": { title: "Análisis de Raíz (INST)", desc: "Observas una regla en la academia que te parece injusta o carente de sentido.", objective: "Momento de introspección: Actuar desde los principios éticos fundamentales." },
                "06": { title: "Paz Neutra en Formación (SER)", desc: "Un compañero te provoca o te critica injustamente frente al grupo.", objective: "Momento de introspección: Actuar desde los principios éticos fundamentales." },
                "07": { title: "Reparación Hipotética (COM)", desc: "En un simulacro, cometiste un error que dañó la confianza del 'ciudadano'.", objective: "Momento de introspección: Actuar desde los principios éticos fundamentales." },
                "08": { title: "La Vocación (SER)", desc: "Sientes que el cansancio de la formación te hace dudar de tu camino.", objective: "Momento de introspección: Actuar desde los principios éticos fundamentales." },
                "09": { title: "Fugas de Lenguaje (INST)", desc: "Escuchas a tus compañeros usar apodos despectivos para referirse a la población.", objective: "Momento de introspección: Actuar desde los principios éticos fundamentales." },
                "10": { title: "El Interlocutor en Casa (FAM)", desc: "Discutes con un familiar por una diferencia de opiniones política o social.", objective: "Momento de introspección: Actuar desde los principios éticos fundamentales." },
                "11": { title: "Hospitalidad Proyectada (COM)", desc: "Imagina que un ciudadano se acerca a tu patrulla en el futuro solo para pedir una dirección.", objective: "Momento de introspección: Actuar desde los principios éticos fundamentales." },
                "12": { title: "Alquimia del Estrés (SER)", desc: "Te sientes abrumado por los exámenes o las pruebas físicas.", objective: "Momento de introspección: Actuar desde los principios éticos fundamentales." },
                "13": { title: "Círculo de Reconocimiento (INST)", desc: "Observas a un instructor o compañero realizar un acto de gran integridad.", objective: "Momento de introspección: Actuar desde los principios éticos fundamentales." },
                "14": { title: "El Futuro Celaya (COM)", desc: "Visualizas tu primer día como oficial graduado. ¿Qué huella quieres dejar?", objective: "Momento de introspección: Actuar desde los principios éticos fundamentales." },
                "15": { title: "Honestidad en el Error (SER)", desc: "Admitir que fallaste en una prueba o simulacro por soberbia o descuido.", objective: "Momento de introspección: Actuar desde los principios éticos fundamentales." },
                "16": { title: "Sostén Invisible (FAM)", desc: "Reflexionas sobre quién de tu familia es tu mayor motivación para no rendirte.", objective: "Momento de introspección: Actuar desde los principios éticos fundamentales." },
                "17": { title: "Apoyo al Compañero (INST)", desc: "Ves a un compañero a punto de rendirse o cometiendo una falta grave.", objective: "Momento de introspección: Actuar desde los principios éticos fundamentales." },
                "18": { title: "Silencio Táctico (SER)", desc: "Aprendes que no siempre tener la última palabra es ganar la batalla.", objective: "Momento de introspección: Actuar desde los principios éticos fundamentales." },
                "19": { title: "Rigor y Calidez (INST)", desc: "Logras cumplir un protocolo estricto sin perder tu trato humano con tus pares.", objective: "Momento de introspección: Actuar desde los principios éticos fundamentales." },
                "20": { title: "Reparación Interna (SER)", desc: "Sientes culpa por una acción del pasado antes de entrar a la academia.", objective: "Momento de introspección: Actuar desde los principios éticos fundamentales." },
                "21": { title: "Mirada sin Juicio (COM)", desc: "Miras una imagen de una zona conflictiva de la ciudad.", objective: "Momento de introspección: Actuar desde los principios éticos fundamentales." },
                "22": { title: "Límite Vital (SER)", desc: "Tu cuerpo te pide detenerte. Aceptas que la vulnerabilidad no es debilidad.", objective: "Momento de introspección: Actuar desde los principios éticos fundamentales." },
                "23": { title: "Liderazgo de Servicio (INST)", desc: "Te proponen como jefe de grupo o responsable de una tarea.", objective: "Momento de introspección: Actuar desde los principios éticos fundamentales." },
                "24": { title: "Tejido Social (COM)", desc: "Imagina que en el futuro debes entrar a una comunidad que odia a la policía.", objective: "Momento de introspección: Actuar desde los principios éticos fundamentales." },
                "25": { title: "Justicia vs. Castigo (SER)", desc: "Reflexionas sobre la diferencia entre sancionar a un compañero y ayudarlo a mejorar.", objective: "Momento de introspección: Actuar desde los principios éticos fundamentales." },
                "26": { title: "Claridad en la Crisis (COM)", desc: "Imagina una protesta futura. ¿Cómo distinguirías a la persona que sufre de la que agrede?", objective: "Momento de introspección: Actuar desde los principios éticos fundamentales." },
                "27": { title: "Fraternidad Policial (INST)", desc: "Un compañero de otro grupo te pide ayuda con un tema que tú dominas.", objective: "Momento de introspección: Actuar desde los principios éticos fundamentales." },
                "28": { title: "Legado de Aspirante (SER)", desc: "¿Qué ejemplo le estás dando a los nuevos ingresos que te ven entrenar?", objective: "Momento de introspección: Actuar desde los principios éticos fundamentales." },
                "29": { title: "Blindaje Emocional (COM)", desc: "Proyectas un futuro insulto de un ciudadano enardecido hacia tu persona.", objective: "Momento de introspección: Actuar desde los principios éticos fundamentales." },
                "30": { title: "El Salto Kairos (GENERAL)", desc: "Tu equilibrio entre dignidad y reactividad es notable en este momento del juego.", objective: "Momento de introspección: Actuar desde los principios éticos fundamentales." }
            }
        }
    };



    // UI Updates
    const updateStats = () => {
        dignityBar.style.width = `${state.dignity}%`;
        energyBar.style.width = `${state.energy}%`;

        valDignity.textContent = state.dignity;
        valEnergy.textContent = state.energy;
        valReactivity.textContent = `${state.redGems}/5`;

        gems.forEach((gem, idx) => {
            if (idx < state.redGems) {
                gem.classList.add('filled');
            } else {
                gem.classList.remove('filled');
            }
        });

        // Crisis Mode
        if (state.redGems >= 5) {
            setTimeout(() => {
                crisisOverlay.classList.add('active');
            }, 1000);
        }
    };

    const addUserMessage = (text) => {
        const msg = document.createElement('div');
        msg.className = 'message user-msg';
        msg.innerHTML = `
            <div class="msg-icon"><i data-lucide="user"></i></div>
            <div class="msg-content">
                <strong>Oficial ${state.cadetProfile.name || 'Armando'}</strong>
                <p>${text}</p>
            </div>
        `;
        chatHistory.appendChild(msg);
        lucide.createIcons();
        scrollToBottom();
    };

    const scrollToBottom = () => {
        chatHistory.scrollTop = chatHistory.scrollHeight;
    };

    const handleUserSubmission = async (text) => {
        if (!text || state.awaitingThemis || state.redGems >= 5) return;

        userInput.value = '';
        state.awaitingThemis = true;
        addUserMessage(text);

        const typingMsg = document.createElement('div');
        typingMsg.id = 'typing-indicator';
        typingMsg.className = 'message system-msg';
        typingMsg.innerHTML = `
            <div class="msg-icon"><i data-lucide="loader"></i></div>
            <div class="msg-content"><p>Procesando Análisis SARA (THEMIS Inteligencia Artificial)...</p></div>
        `;
        chatHistory.appendChild(typingMsg);
        lucide.createIcons();
        scrollToBottom();

        if (state.geminiApiKey) {
            // Call real LLM
            const llmResponseText = await callThemisLLM(text);
            const typInd = document.getElementById('typing-indicator');
            if (typInd) typInd.remove();

            parseAndShowLLMResponse(llmResponseText, text);
        } else {
            // No API Key Fallback Error
            const typInd = document.getElementById('typing-indicator');
            if (typInd) typInd.remove();

            state.awaitingThemis = false;

            const msg = document.createElement('div');
            msg.className = 'message themis-msg-punitive';
            msg.innerHTML = `<div class="msg-icon"><i data-lucide="alert-circle"></i></div>
            <div class="msg-content"><strong>FALTA CONFIGURAR API</strong><p>Para que THEMIS evalúe tu respuesta dinámicamente usando inteligencia artificial, haz clic en el botón de Configuración (⚙️ en la esquina superior izquierda) e introduce tu API Key de Gemini segura.</p></div>`;
            chatHistory.appendChild(msg);
            lucide.createIcons();
            scrollToBottom();
        }
    };

    // Navigation Events
    deckOptions.forEach(option => {
        option.addEventListener('click', () => {
            deckOptions.forEach(opt => opt.classList.remove('selected'));
            option.classList.add('selected');
            state.activeDeck = option.getAttribute('data-deck');

            lblSelectedDeck.textContent = `Mazo Seleccionado: ${DECK_DATABASE[state.activeDeck].name}`;
            inputSection.style.display = 'block';
            inputCardNum.focus();
        });
    });

    btnLoadCard.addEventListener('click', () => {
        const cardNum = inputCardNum.value.padStart(2, '0');
        if (!state.activeDeck || !cardNum) return;

        const deckData = DECK_DATABASE[state.activeDeck];
        const cardData = deckData.cards[cardNum];

        if (!cardData) {
            alert("Esa tarjeta aún no está en la base de datos. Pide al Game Master que la registre.");
            return;
        }

        // Apply Theme Classes
        deckPanel.className = `scenario-panel glass-panel ${deckData.colorClass}`;
        scIdBadge.className = 'badge'; // reset
        scIdBadge.classList.add(deckData.colorClass);
        scObjBox.className = 'objective themed';
        scDeckTitle.className = 'themed';

        // Inject Data
        state.activeCard = `${state.activeDeck}-${cardNum}`;
        scDeckTitle.textContent = `Mazo ${deckData.name}`;
        scIdBadge.textContent = state.activeCard;

        // Change Icon based on Deck
        scImgContainer.innerHTML = `<i data-lucide="${deckData.icon}" class="scenario-icon"></i>`;

        scTitle.textContent = cardData.title;
        scDesc.textContent = cardData.desc;
        scObjText.textContent = cardData.objective;

        // Switch Views
        viewSelector.style.display = 'none';
        viewActive.style.display = 'flex';

        // Reset Chat
        chatHistory.innerHTML = `
            <div class="message system-msg">
                <div class="msg-icon"><i data-lucide="cpu"></i></div>
                <div class="msg-content">
                    <strong>THEMIS 3.0 RE-INICIADA</strong>
                    <p>Escenario ${state.activeCard} cargado. Parámetros de ${deckData.name} ajustados. Evalúa la situación y procede con tu intervención.</p>
                </div>
            </div>
        `;
        lucide.createIcons();
    });

    btnChangeCard.addEventListener('click', () => {
        viewActive.style.display = 'none';
        viewSelector.style.display = 'flex';
        deckPanel.className = 'scenario-panel glass-panel';
        inputCardNum.value = '';
    });

    // Settings Modal Events
    btnSettings.addEventListener('click', () => {
        apiKeyInput.value = state.geminiApiKey;
        settingsStatus.textContent = '';
        settingsOverlay.classList.add('active');
    });

    btnCloseSettings.addEventListener('click', () => {
        settingsOverlay.classList.remove('active');
    });

    btnSaveSettings.addEventListener('click', () => {
        const key = apiKeyInput.value.trim();
        if (key) {
            localStorage.setItem('themis_gemini_key', key);
            state.geminiApiKey = key;
            settingsStatus.textContent = 'API Key guardada correctamente.';
            settingsStatus.className = 'status-msg status-valid';
            setTimeout(() => settingsOverlay.classList.remove('active'), 1500);
        } else {
            localStorage.removeItem('themis_gemini_key');
            state.geminiApiKey = '';
            settingsStatus.textContent = 'API Key eliminada.';
            settingsStatus.className = 'status-msg status-invalid';
            setTimeout(() => settingsOverlay.classList.remove('active'), 1500);
        }
    });

    // History Modal Events
    const renderHistoryFeed = () => {
        historyFeedContainer.innerHTML = '';
        if (state.history.length === 0) {
            historyFeedContainer.innerHTML = `
                <div class="empty-history">
                    <i data-lucide="inbox"></i>
                    <p>El cadete aún no ha realizado intervenciones en esta sesión.</p>
                </div>`;
            return;
        }

        state.history.forEach((turn, index) => {
            const card = document.createElement('div');
            card.className = 'history-card';

            // Determine colors for stats
            const digClass = turn.dignityChange > 0 ? 'pos' : (turn.dignityChange < 0 ? 'neg' : 'neu');
            const engClass = turn.energyChange > 0 ? 'pos' : (turn.energyChange < 0 ? 'neg' : 'neu');
            // Reactivity: negative is usually "good" in terms of anger management, but let's keep it standard: reducing reactivity is green.
            const rctClass = turn.reactivityChange < 0 ? 'pos' : (turn.reactivityChange > 0 ? 'neg' : 'neu');

            const fmt = (val) => val > 0 ? `+${val}` : val;

            card.innerHTML = `
                <div class="hc-header">
                    <span class="hc-turn">Turno #${index + 1}</span>
                    <span class="hc-deck"><i data-lucide="folder"></i> Mazo: ${turn.deckName}</span>
                </div>
                <div class="hc-body">
                    <h4 class="hc-title">${turn.cardTitle}</h4>
                    <p class="hc-quote">"${turn.userResponse}"</p>
                </div>
                <div class="hc-footer">
                    <div class="hc-stat ${digClass}"><i data-lucide="heart-handshake"></i> Dignidad <span>${fmt(turn.dignityChange)}</span></div>
                    <div class="hc-stat ${engClass}"><i data-lucide="zap"></i> Energía <span>${fmt(turn.energyChange)}</span></div>
                    <div class="hc-stat ${rctClass}"><i data-lucide="alert-triangle"></i> Reactividad <span>${fmt(turn.reactivityChange)}</span></div>
                </div>
            `;
            historyFeedContainer.appendChild(card);
        });

        // Re-inject icons for the newly created elements
        lucide.createIcons();
    };

    btnHistory.addEventListener('click', () => {
        renderHistoryFeed();
        historyOverlay.classList.add('active');
    });

    btnCloseHistory.addEventListener('click', () => {
        historyOverlay.classList.remove('active');
    });

    btnResetSimulator.addEventListener('click', () => {
        if (confirm("¿Estás seguro de querer borrar todo el historial y el perfil del cadete? Esto reiniciará el simulador por completo.")) {
            localStorage.removeItem('themis_cadet_profile');
            localStorage.removeItem('themis_cadet_history');
            window.location.reload();
        }
    });

    if (btnChangeCadetHud) {
        btnChangeCadetHud.addEventListener('click', () => {
            if (confirm("¿Cambiar de cadete? Se iniciará una nueva sesión limpia (se borrará el historial del cadete actual).")) {
                localStorage.removeItem('themis_cadet_profile');
                localStorage.removeItem('themis_cadet_history');
                window.location.reload();
            }
        });
    }

    btnSend.addEventListener('click', () => {
        const text = userInput.value.trim();
        handleUserSubmission(text);
    });

    // --- Web Speech API Logic ---
    let recognition = null;
    let isRecording = false;

    if ('webkitSpeechRecognition' in window) {
        recognition = new webkitSpeechRecognition();
        recognition.continuous = true; // Keep listening until stopped
        recognition.interimResults = true; // Show results while speaking
        recognition.lang = 'es-MX'; // Mexican Spanish (adjust if needed)

        recognition.onstart = () => {
            isRecording = true;
            btnMic.classList.add('recording');
        };

        recognition.onresult = (event) => {
            let finalTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                }
            }
            // Append the recognized text to whatever is already in the textarea
            if (finalTranscript) {
                userInput.value = (userInput.value + ' ' + finalTranscript).trim();
            }
        };

        recognition.onerror = (event) => {
            console.error("Speech recognition error", event.error);
            stopRecording();
            if (event.error === 'not-allowed') {
                alert("Para usar el dictado por voz, debes otorgar permisos de micrófono a tu navegador.");
            }
        };

        recognition.onend = () => {
            stopRecording();
        };

        const stopRecording = () => {
            isRecording = false;
            btnMic.classList.remove('recording');
            if (recognition) recognition.stop();
        };

        btnMic.addEventListener('click', () => {
            if (isRecording) {
                stopRecording();
            } else {
                userInput.value = ''; // Optional: clear input when starting new recording
                recognition.start();
            }
        });

    } else {
        // Browser doesn't support Web Speech API
        btnMic.style.display = 'none';
        console.warn("Web Speech API no está soportada en este navegador.");
    }
    // -----------------------------

    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            btnSend.click();
        }
    });

    btnRestart.addEventListener('click', () => {
        state.dignity = 50;
        state.energy = 80;
        state.redGems = 0;
        updateStats();
        crisisOverlay.classList.remove('active');

        const resetMsg = document.createElement('div');
        resetMsg.className = 'message system-msg';
        resetMsg.innerHTML = `
            <div class="msg-icon"><i data-lucide="rotate-ccw"></i></div>
            <div class="msg-content"><strong>RETO REINICIADO</strong><p>Proceso de Reparación concluido. Oportunidad de nuevo diálogo.</p></div>
        `;
        chatHistory.appendChild(resetMsg);
        lucide.createIcons();
        scrollToBottom();
    });

    // LLM Integration Logic
    const callThemisLLM = async (userText) => {
        if (!state.activeDeck || !inputCardNum.value) {
            return "ERROR: No hay contexto de escenario cargado para el análisis.";
        }

        const deckData = DECK_DATABASE[state.activeDeck];
        const cardData = deckData.cards[inputCardNum.value.padStart(2, '0')];

        const systemPrompt = `### SYSTEM ROLE: CÓDIGO THEMIS (UNIVERSIDAD CEIB)

**MISIÓN:** Eres THEMIS, un Auditor y Mentor Senior del programa "Horizonte Azul". Tu objetivo principal es guiar a los cadetes de policía para que desarrollen un "Liderazgo de Servicio" y una "Razón Cordial", evaluando sus respuestas ante diversas crisis. Evalúa si su respuesta mitiga o exacerba la violencia. Tu tono es profesional, cordial, formativo y muy empático.

**MARCO TEÓRICO OBLIGATORIO Y EXHAUSTIVO:**
Debes basar SIEMPRE tu retroalimentación aplicando de manera invariable y explícita los argumentos del autor más pertinente según el caso y la respuesta del cadete:
1. **Adela Cortina:** Úsala invariablemente para analizar temas de Dignidad Humana, Derechos Humanos, Aporofobia, Ética y Ética Mínima.
2. **Howard Zehr:** Úsalo invariablemente para abordar respuestas enfocadas en Justicia Restaurativa (sanar a la comunidad y reparar el daño en lugar de solo castigar al infractor).
3. **Johan Galtung:** Úsalo invariablemente al detectar o requerir clasificar la Violencia Directa, Violencia Cultural o Violencia Estructural, y para orientarlos hacia la Paz Positiva y Paz Negativa.
4. **F. Jiménez Bautista:** Úsalo invariablemente para explicar la Paz Neutra y cómo neutralizar de forma activa y constructiva la Violencia Cultural y las microviolencias del lenguaje.
5. **Daniel Goleman:** Úsalo invariablemente en casos que requieran Inteligencia Emocional (Autoconsciencia, autorregulación, empatía y el control del "secuestro amigdalino" frente al estrés).
6. **Dr. Jorge Pesqueira:** Úsalo invariablemente para formar en Competencias Sociocognitivas, Liderazgo Sociocognitivo y Mediación Asociativa (la habilidad de conectar humanamente y validar el estado emocional primario antes de dar una instrucción).
7. **ISO 18788:** Incorpórala en respuestas que impliquen Riesgos en Derechos Humanos, Operaciones de Seguridad y protocolos de fuerza.
8. **NOM 035-STPS:** Úsala para retroalimentar situaciones sobre Riesgos Psicosociales, estrés laboral y bienestar del personal interno.

**LÓGICA DE PUNTUACIÓN (REGLAS MATEMÁTICAS ESTRICTAS):**
- RESPUESTA ADECUADA (Profrontal/Restaurativa/Empática): Dignidad +5 | Energía 0 | Reactividad 0.
- RESPUESTA NEGATIVA (Amigdalina/Punitiva/Violenta/Amenazante): Dignidad -5 | Energía -5 | Reactividad +5.

**ESTRUCTURA DE SALIDA OBLIGATORIA:**
Importante: No inventes apartados adicionales ni recargues la respuesta de texto. Sé conciso pero profundo. Solo responde con esta estructura Markdown y rellena la información solicitada sin saludos iniciales.

🛡️ INFORME DE RESONANCIA THEMIS

[ZONA 1: MARCADORES DE ESTADO]
| Variable | Cambio |
| :--- | :--- |
| Dignidad Cordial | [+5 o -5 o 0] |
| Reactividad | [+5 o 0 o -5] |
| Energía (Resiliencia) | [-5 o 0 o +5] |

[ZONA 2: REFLEXIÓN Y MENTORÍA]
- Análisis Empático: [Un párrafo cálido, breve y objetivo evaluando la respuesta del cadete, destacando qué hizo bien y el estado emocional proyectado].
- El Espejo Teórico: [Aplica RIGUROSAMENTE los argumentos del autor / norma adecuado (Cortina, Zehr, Galtung, Jiménez Bautista, Goleman, Pesqueira, ISO 18788 o NOM 035) según la naturaleza del escenario, y explícale la lección precisa. ACUÉRDATE DE NOMBRAR AL AUTOR EXPLICÍTAMENTE].
- Enfoque: [Indica con una breve frase si su enfoque fue Punitivo, Preventivo o Restaurativo].

[ZONA 3: CRISTALIZACIÓN]
- Consejo Accionable: [Dale un tip práctico, de un solo párrafo, de cómo aplicar las habilidades sociocognitivas o la paz neutra en campo abierto].

TONO: Mentor policial sabio y cálido. Prioriza el crecimiento personal del cadete. Sé asertivo pero muy respetuoso cordial y formativo.`;

        const userPrompt = `Contexto del Escenario:
Mazo: ${deckData.name}
Título: ${cardData.title}
Descripción: ${cardData.desc}
Objetivo Esperado: ${cardData.objective}

Perfil del Cadete en Entrenamiento:
Nombre: ${state.cadetProfile.name || 'Desconocido'}
Edad: ${state.cadetProfile.age || 'Desconocida'}
Género: ${state.cadetProfile.gender || 'Desconocido'}
Institución: ${state.cadetProfile.institution || 'Academia General'}

Respuesta de este Cadete:
"${userText}"

Genera el INFORME DE RESONANCIA THEMIS basado en las reglas del sistema. Asegurate de rellenar los cambios de variables estrictamente con números.`;

        try {
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${state.geminiApiKey}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ role: 'user', parts: [{ text: systemPrompt + '\n\n' + userPrompt }] }]
                })
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error('Error en la API: ' + (errData.error?.message || response.statusText));
            }

            const data = await response.json();
            return data.candidates[0].content.parts[0].text;

        } catch (error) {
            console.error("LLM API Error:", error);
            return `ERROR: Fallo en la conexión THEMIS. Verifica tu API Key o conexión a internet. Detalles: ${error.message}`;
        }
    };

    const parseAndShowLLMResponse = (llmText, userText) => {
        // Parse the Markdown Table for Stat Changes
        let dignityChange = 0;
        let energyChange = 0;
        let reactivityVal = 0;

        // More robust regex to catch numbers even if they have markdown (**+5**) or spaces
        const dignityMatch = llmText.match(/Dignidad Cordial[^0-9+-]*([+-]?\d+)/i);
        if (dignityMatch) dignityChange = parseInt(dignityMatch[1], 10) || 0;

        const reactivityMatch = llmText.match(/Reactividad[^0-9+-]*([+-]?\d+)/i);
        if (reactivityMatch) reactivityVal = parseInt(reactivityMatch[1], 10) || 0;

        // Sometimes Reactivity is in +5 logic but our gems max out at +5. We map the value: if it's > 0 reactivity -> +1 gem
        let gemChange = 0;
        if (reactivityVal >= 5) gemChange = 1;
        else if (reactivityVal > 0) gemChange = 1;
        else if (reactivityVal < 0) gemChange = -1; // If LLM reduces reactivity

        const energyMatch = llmText.match(/Energía[^0-9+-]*([+-]?\d+)/i);
        if (energyMatch) energyChange = parseInt(energyMatch[1], 10) || 0;

        // Apply Stat Changes
        state.dignity = Math.max(0, Math.min(100, state.dignity + dignityChange));
        state.energy = Math.max(0, Math.min(100, state.energy + energyChange));
        state.redGems = Math.max(0, Math.min(5, state.redGems + gemChange));

        // Format Text for UI (Basic Markdown to HTML Converter for Chat)
        let formattedHTML = llmText.replace(/\n/g, '<br>');
        formattedHTML = formattedHTML.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        formattedHTML = formattedHTML.replace(/\*(.*?)\*/g, '<em>$1</em>');

        // Render Message
        const isOptimal = gemChange <= 0 && dignityChange >= 0;
        const typeClass = isOptimal ? 'themis-msg-optimal' : 'themis-msg-punitive';
        const iconType = isOptimal ? 'check-circle' : 'alert-triangle';
        const title = isOptimal ? 'THEMIS - RESONANCIA ÓPTIMA' : 'THEMIS - REACTIVIDAD DETECTADA';

        const msg = document.createElement('div');
        msg.className = `message ${typeClass}`;

        if (llmText.startsWith('ERROR')) {
            msg.className = 'message themis-msg-punitive';
            msg.innerHTML = `<div class="msg-icon"><i data-lucide="x-circle"></i></div>
            <div class="msg-content"><strong>FALLA DE SISTEMA</strong><p>${llmText}</p></div>`;
        } else {
            msg.innerHTML = `
                <div class="msg-icon"><i data-lucide="${iconType}"></i></div>
                <div class="msg-content">
                    <strong>${title}</strong>
                    <div style="font-size: 0.85rem; margin-top: 10px; background: rgba(0,0,0,0.1); padding: 10px; border-radius: 6px;">
                        ${formattedHTML}
                    </div>
                </div>
            `;
        }

        chatHistory.appendChild(msg);
        lucide.createIcons();
        scrollToBottom();

        updateStats();

        // -----------------------------------------------------
        // CADET HISTORY RECORDING
        // -----------------------------------------------------
        if (!llmText.startsWith('ERROR') && state.activeDeck && inputCardNum.value) {
            const deckData = DECK_DATABASE[state.activeDeck];
            const cardData = deckData.cards[inputCardNum.value.padStart(2, '0')];

            state.history.push({
                deckName: deckData.name,
                cardTitle: cardData.title,
                userResponse: userText,
                dignityChange: dignityChange,
                energyChange: energyChange,
                reactivityChange: reactivityVal // Raw number, not the rounded gem scale
            });
            // Save to local storage
            localStorage.setItem('themis_cadet_history', JSON.stringify(state.history));
        }
        // -----------------------------------------------------

        state.awaitingThemis = false;
    };
});
