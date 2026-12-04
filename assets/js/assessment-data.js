"use strict";

window.teamAssessment = [
  {
    title: "Prima Voce",
    focus: "Ascolto e prenotazione",
    items: [
      ["Prima di fissare la visita, chiedo quale aspetto dell’attesa, dell’ambiente o della comunicazione può fare la differenza per la persona.", "Chiedi quale accorgimento renderebbe più semplice il primo appuntamento."],
      ["Propongo una fascia oraria che riduca l’attesa, quando è una priorità per la persona.", "Individua con la segreteria una fascia con meno attesa prevedibile."],
      ["Quando mi manca un’informazione, verifico con un collega prima di dare indicazioni.", "Concorda chi contattare quando serve chiarire un adattamento."],
      ["Quando utile, anticipo come sarà lo studio o come si svolgerà la visita.", "Offri una foto dello studio o una breve sequenza della visita."],
      ["Prima dell’arrivo, comunico l’adattamento concordato a chi accoglierà la persona.", "Condividi l’accorgimento concordato con chi accoglierà la persona."],
      ["Verifico che cosa intende il mio interlocutore prima di rassicurarlo sulla visita.", "Riformula quanto hai capito e chiedi conferma prima di concludere."]
    ],
    cases: [
      {
        context: "Al telefono, il genitore di un ragazzo di 13 anni con disturbo dello spettro autistico minimizza le difficoltà delle visite precedenti. C’è tempo per ascoltare prima di scegliere l’orario.",
        prompt: "Che cosa gli diresti prima di proporre l’appuntamento?",
        art: "prima-voce-junior.webp",
        artRow: 0,
        choices: [
          { label: "Rassicuro il genitore e propongo il primo appuntamento disponibile.", line: "Capisco la preoccupazione. Per giovedì ho un posto alle dieci.", score: 2, feedback: "La rassicurazione lascia inesplorate le difficoltà delle visite precedenti." },
          { label: "Chiedo qualche dettaglio sulle visite precedenti prima di dare una risposta.", line: "Mi racconta che cosa è successo nelle visite precedenti?", score: 1, feedback: "Hai aperto il dialogo. Esplicitare quali adattamenti puoi concordare aiuterebbe a tradurre i dettagli in un appuntamento più gestibile." },
          { label: "Spiego che possiamo adattare tempi e modalità e chiedo cosa renderebbe la visita più semplice.", line: "Possiamo adattare tempi e modalità. Che cosa renderebbe più gestibile il prossimo appuntamento?", score: 0, feedback: "Hai collegato l’ascolto a una possibilità concreta di adattamento." }
        ]
      },
      {
        context: "La madre di un ragazzo di 13 anni con disturbo dello spettro autistico segnala che rumore e attesa erano un problema. Lo accoglierà un’altra operatrice.",
        prompt: "Come prepari l’appuntamento e il passaggio di informazioni?",
        art: "prima-voce-junior.webp",
        artRow: 1,
        choices: [
          { label: "Concordo un accorgimento e lo comunico a chi sarà presente.", score: 0, feedback: "La persona trova un team che conosce l’accorgimento concordato. Una scheda funzionale, se utile, può completare quanto già emerso." },
          { label: "Invio la scheda funzionale e fisso l’orario usuale. Il team leggerà la scheda all’arrivo.", score: 2, feedback: "La scheda raccoglie informazioni. Usarle prima della visita permette di organizzare l’attesa e il passaggio al team." },
          { label: "Invio la scheda, registro la sensibilità al rumore e lascio a chi accoglie la decisione sull’adattamento.", score: 1, feedback: "Hai reso disponibile un dato utile. Concordare in anticipo un accorgimento chiarirebbe al ragazzo che cosa troverà e alla collega che cosa predisporre." }
        ]
      }
    ]
  },
  {
    title: "Soglia",
    focus: "Accoglienza e ambiente sensoriale",
    items: [
      ["So indicare un punto di attesa meno esposto a rumori o luci.", "Individua un luogo a bassa stimolazione che il team possa proporre."],
      ["All’ingresso lascio alla persona il tempo di orientarsi e calibro tono e distanza prima di avvicinarmi.", "Prima di salutare, osserva dove si orienta la sua attenzione."],
      ["Riduco gli stimoli evitabili quando noto segnali di disagio.", "Scegli uno stimolo di fondo che puoi ridurre rapidamente."],
      ["Se noto disagio all’accoglienza, descrivo ai colleghi che cosa ho osservato e che cosa ha aiutato.", "Concorda chi avvisare e quali segnali osservabili riferire."],
      ["Lascio spazio al silenzio o a uno sguardo distolto senza attribuirgli subito un significato.", "Lascia tempo per rispondere e offri un altro modo di comunicare."],
      ["Tengo pronti i supporti visivi o di comunicazione aumentativa e alternativa concordati.", "Controlla prima dell’arrivo di avere a portata di mano il supporto previsto."]
    ],
    cases: [
      {
        context: "Una ragazza di 12 anni con disturbo dello spettro autistico si ferma all’ingresso di uno studio nuovo. Ha le cuffie antirumore. Il team sa come lasciarle tempo e spazio.",
        prompt: "Quale primo intervento mette la persona nelle condizioni di scegliere come entrare?",
        art: "soglia-junior.webp",
        artRow: 0,
        choices: [
          { label: "La invito a entrare e le spiego che l’ambiente è sicuro.", score: 2, feedback: "La spiegazione non chiarisce che cosa, per quella persona, renda difficile entrare." },
          { label: "Attendo qualche istante, senza insistere, e osservo dove guarda.", score: 1, feedback: "Hai lasciato tempo per orientarsi. Un accordo tra colleghi renderebbe più coerenti tono, distanza e tempi." },
          { label: "Attivo il tempo di soglia concordato: una persona accompagna, gli altri lasciano spazio.", score: 0, feedback: "La risposta condivisa tutela il tempo della persona e riduce le sollecitazioni simultanee." }
        ]
      },
      {
        context: "Nella sala d’attesa la TV è accesa e c’è via vai. La ragazza con disturbo dello spettro autistico indica le cuffie e segnala che il rumore la disturba. È disponibile un angolo più tranquillo.",
        prompt: "Quale modalità di accoglienza adotteresti?",
        art: "soglia-junior.webp",
        artRow: 1,
        choices: [
          { label: "Mantengo il posto vicino alla TV e comunico che l’attesa sarà breve.", score: 2, feedback: "Conoscere il tempo di attesa può aiutare. Rimane però lo stimolo che sta contribuendo al disagio." },
          { label: "Riduco gli stimoli evitabili, offro un posto più tranquillo e aggiorno il team.", score: 0, feedback: "Hai agito sull’ambiente e dato al team un’informazione utile per l’ingresso in visita." },
          { label: "Abbasso il volume della TV e mantengo l’attesa nello stesso posto.", score: 1, feedback: "Hai ridotto uno stimolo. Offrire anche l’angolo tranquillo permetterebbe alla ragazza di scegliere in base a come vive il resto dell’attesa." }
        ]
      }
    ]
  },
  {
    title: "Dialogo Possibile",
    focus: "Comunicazione durante la visita",
    items: [
      ["Prima di un gesto, anticipo cosa farò con parole o immagini comprensibili alla persona.", "Prepara un supporto per mostrare il prossimo gesto prima di eseguirlo."],
      ["Adatto ritmo, parole e livello di dettaglio al modo in cui la persona comunica.", "Prova un’istruzione concreta alla volta e lascia tempo per rispondere."],
      ["Modifico quello che sto facendo quando la persona segnala, anche con un gesto, che desidera fermarsi.", "Concorda o osserva un segnale che permetta di chiedere una pausa."],
      ["Dopo una domanda o una proposta, lascio il tempo di rispondere prima di ripeterla o passare oltre.", "Riserva un margine per spiegazioni, pause e verifiche di comprensione."],
      ["Quando utile e gradito, coinvolgo il caregiver come supporto al dialogo con la persona.", "Chiarisci con la persona e il caregiver quale tipo di aiuto è gradito."],
      ["Se l’approccio non facilita la comunicazione, adatto la proposta o cambio modalità.", "Prepara un’alternativa concreta alla spiegazione che usi più spesso."]
    ],
    cases: [
      {
        context: "Alla vista dello specchietto, una ragazza di 13 anni con disturbo dello spettro autistico alza la mano per usare il segnale di stop concordato. Il passaggio può essere riproposto in seguito.",
        prompt: "Come rispondi al segnale e concordi il passo successivo?",
        art: "dialogo-junior.webp",
        artRow: 0,
        choices: [
          { label: "Spiego perché lo specchietto serve e ripropongo subito lo stesso passaggio.", score: 2, feedback: "La spiegazione informa, ma riproporre subito il gesto lascia poco spazio al segnale di stop." },
          { label: "Interrompo, chiedo al caregiver che cosa ha aiutato altre volte e propongo di mostrare lo specchietto da lontano.", score: 1, feedback: "Hai rispettato lo stop e proposto un’alternativa. Verifica prima se la persona vuole considerarla e richiama la sequenza che il team ha concordato con lei." },
          { label: "Interrompo, riconosco lo stop e offro una modalità graduale già concordata, se la persona la accetta.", score: 0, feedback: "Hai dato valore al segnale di stop e lasciato alla persona un ruolo nella decisione sul passo successivo." }
        ]
      },
      {
        context: "La ragazza con disturbo dello spettro autistico ha indicato che preferisce vedere un’immagine prima di ogni gesto. Stai per proporre il primo passaggio della visita.",
        prompt: "Quale sequenza useresti prima di procedere?",
        art: "dialogo-junior.webp",
        artRow: 1,
        choices: [
          { label: "Mostro il passaggio, concordo come fermarci e lascio tempo per una risposta.", score: 0, feedback: "La sequenza rende il gesto prevedibile e permette alla persona di intervenire prima che inizi." },
          { label: "Spiego l’intera seduta a voce e poi passo al primo gesto.", score: 2, feedback: "Le informazioni sono presenti. Adattarne formato e ritmo offre alla persona un modo più accessibile di usarle." },
          { label: "Mostro una sola immagine e poi inizio il gesto alla fine della spiegazione.", score: 1, feedback: "Hai ridotto la quantità di informazioni. Prima del gesto lascia alla ragazza il tempo di rispondere e richiama il segnale di stop." }
        ]
      }
    ]
  },
  {
    title: "Tenuta",
    focus: "Ascolto e coordinamento nelle criticità",
    items: [
      ["Riconosco cambiamenti nel comportamento che possono segnalare un aumento del disagio.", "Concorda con il team quali segnali osservare e come comunicarli."],
      ["Se il disagio cresce durante la seduta, mi coordino con il team per rendere possibile la pausa e ridurre gli stimoli evitabili.", "Identifica chi può ridurre gli stimoli mentre la seduta è in pausa."],
      ["Do tempo per rivalutare la situazione anche quando l’agenda è piena.", "Concorda un margine organizzativo che renda praticabile la pausa."],
      ["Nei momenti di disagio, valuto con il team quali risposte non coercitive sono praticabili secondo le procedure del servizio.", "Rivedi con il team quali risposte non coercitive sono disponibili e chi le coordina."],
      ["Dopo un episodio di forte disagio rivedo con il team cosa ha aiutato e cosa va modificato.", "Dedica un breve confronto a segnali, risposta del team ed esito osservato."],
      ["Per la visita successiva pianifico gli adattamenti utili alla persona emersi dall’episodio.", "Trasforma un fattore emerso nella seduta in un adattamento per l’appuntamento successivo."]
    ],
    cases: [
      {
        context: "L’agenda è in ritardo. Durante una manovra semplice, un ragazzo di 14 anni con disturbo dello spettro autistico si irrigidisce e usa il segnale di pausa concordato. Un collega può affiancarti.",
        prompt: "Come ti coordini con il team e con la persona?",
        art: "tenuta-junior.webp",
        artRow: 0,
        choices: [
          { label: "Provo a terminare rapidamente la manovra prima di fare una pausa.", score: 2, feedback: "In questo scenario, finire la manovra rinvia la risposta a un segnale esplicito di disagio." },
          { label: "Mi fermo e valuto la situazione, decidendo sul momento come coinvolgere i colleghi.", score: 1, feedback: "La pausa risponde alla richiesta. Ruoli concordati permettono al team di rispondere con meno sollecitazioni sovrapposte." },
          { label: "Mi fermo, attivo il supporto concordato, riduco gli stimoli e rivaluto con la persona prima di riprendere.", score: 0, feedback: "La richiesta di pausa guida una risposta coordinata, con spazio per rivalutare se e come proseguire." }
        ]
      },
      {
        context: "Dopo l’interruzione, il ragazzo con disturbo dello spettro autistico torna disponibile a comunicare in uno spazio più tranquillo. La prossima visita sarà gestita da un altro operatore.",
        prompt: "Quale consegna lasci al prossimo operatore?",
        art: "tenuta-junior.webp",
        artRow: 1,
        choices: [
          { label: "Riprogrammo la visita e lascio al prossimo operatore la gestione al momento.", score: 2, feedback: "La visita è fissata. Senza condividere quanto ha aiutato, il prossimo operatore dovrà riscoprirlo sul momento." },
          { label: "Ricostruisco con il team cosa ha aiutato e concordo un adattamento per il prossimo incontro.", score: 0, feedback: "Hai trasformato l’episodio in un’informazione utilizzabile dal team e in una modifica concreta della visita successiva." },
          { label: "Accenno a un collega che uno spazio tranquillo ha aiutato, senza preparare la consegna per il prossimo incontro.", score: 1, feedback: "Hai condiviso un’osservazione utile. Il prossimo operatore ha bisogno di sapere quando proporre quello spazio e come dare seguito alla richiesta di pausa." }
        ]
      }
    ]
  },
  {
    title: "Congedo",
    focus: "Restituzione, continuità e richiamo",
    items: [
      ["Chiudo con una restituzione breve e accessibile alla persona e, quando coinvolto, al caregiver.", "Prepara una frase su quanto accaduto e verifica come è stata compresa."],
      ["Concordo il richiamo tenendo conto della storia della persona e del percorso di cura.", "Fissa il prossimo contatto a partire dalle esigenze emerse durante la visita."],
      ["Prima della prossima visita, indico al team l’adattamento che ha aiutato e in quale momento è stato utile.", "Registra un adattamento osservabile e concretamente ripetibile."],
      ["Nella restituzione riferisco anche cosa ha funzionato e quale passo resta da concordare.", "Chiudi con un elemento riuscito e un prossimo passo condiviso."],
      ["Al congedo mi rivolgo direttamente alla persona e uso il modo di comunicare che ha indicato di preferire.", "Chiedi come la persona preferisce concludere la visita."],
      ["Chiedo alla persona e, quando utile, al caregiver un riscontro sull’esperienza.", "Usa una domanda concreta, per esempio «Cosa cambieresti per la prossima volta?»."]
    ],
    cases: [
      {
        context: "Una parte della seduta è stata difficile per un ragazzo di 12 anni con disturbo dello spettro autistico. Prima di congedarlo, puoi ascoltarlo e concordare un adattamento.",
        prompt: "Come chiudi la visita e concordi che cosa cambiare?",
        art: "congedo-junior.webp",
        artRow: 0,
        choices: [
          { label: "Dico che è andato tutto bene per alleggerire il congedo.", line: "Direi che possiamo chiudere qui. È andata bene. Ci vediamo al prossimo appuntamento.", score: 2, feedback: "La rassicurazione rischia di lasciare senza parole un’esperienza che la persona o il caregiver hanno vissuto diversamente." },
          { label: "Spiego le difficoltà incontrate e rimando a un altro momento la decisione su cosa cambiare.", line: "Oggi questo passaggio è stato difficile. Decideremo più avanti come riprovarlo.", score: 1, feedback: "La difficoltà è riconosciuta. Puoi usare la restituzione per accordarti su un cambiamento concreto." },
          { label: "Riconosco cosa è stato difficile e concordo un adattamento per il prossimo incontro.", line: "Oggi qui ci siamo fermati. C’è qualcosa che vorresti cambiare prima di riprovare?", score: 0, feedback: "Hai riconosciuto l’esperienza e dato continuità al dialogo con un passo concordato." }
        ]
      },
      {
        context: "Una sequenza visiva e una pausa concordata con lui hanno facilitato la visita del ragazzo con disturbo dello spettro autistico. Il prossimo operatore non era presente.",
        prompt: "Che cosa registri perché si possa riproporre ciò che ha aiutato?",
        art: "congedo-junior.webp",
        artRow: 1,
        choices: [
          { label: "Concludo la visita e registro soltanto che si è svolta.", score: 2, feedback: "La registrazione chiude l’appuntamento. Il prossimo operatore non troverà indicazioni sugli adattamenti da preparare." },
          { label: "Riconosco con la persona e con chi la accompagna che la visita è andata bene.", score: 1, feedback: "Valorizzi l’esperienza con chi l’ha vissuta. Registrare che cosa ha aiutato permetterebbe al team di riproporlo." },
          { label: "Restituisco ciò che ha aiutato e lo registro per la prossima visita.", score: 0, feedback: "Rendi esplicito il contributo degli adattamenti e li rendi disponibili a chi accoglierà la persona la prossima volta." }
        ]
      }
    ]
  }
];

window.teamAssessmentReflections = [
  {
    empathy: "Al primo contatto, l’ascolto diventa utile quando una preferenza concreta della persona orienta la prenotazione e raggiunge chi la accoglierà.",
    habits: ["Chiedere esigenze e preferenze", "Proporre un orario con poca attesa", "Verificare le informazioni con il team", "Anticipare la visita", "Passare le informazioni al team", "Verificare prima di rassicurare"],
    cases: [
      {
        title: "Dalla rassicurazione all’ascolto", habit: 0,
        action: "Prima di fissare la visita, chiedi che cosa ha reso difficile quella precedente e concorda un adattamento fattibile.",
        example: "C’è stato un momento particolarmente difficile? Che cosa renderebbe più gestibile il prossimo appuntamento?",
        indicator: "La persona o chi la supporta ha potuto indicare una preferenza concreta prima di concordare l’appuntamento."
      },
      {
        title: "Usare le informazioni prima della visita", habit: 4,
        action: "Trasforma il bisogno emerso in una consegna: annota l’adattamento concordato e verifica chi lo attiverà all’arrivo.",
        example: "Abbiamo concordato di ridurre l’attesa in sala. Lo comunico alla collega che vi accoglierà.",
        indicator: "Prima dell’arrivo, chi accoglie sa dire quale accorgimento è previsto e chi se ne occupa."
      }
    ],
    check: "Quale informazione, se non arrivasse a chi accoglie, cambierebbe concretamente la prima visita?"
  },
  {
    empathy: "All’ingresso, rispettare la soglia significa lasciare tempo e rendere disponibili alternative sensoriali che la persona possa effettivamente scegliere.",
    habits: ["Offrire un luogo di attesa più tranquillo", "Calibrare il contatto iniziale", "Ridurre gli stimoli evitabili", "Avvisare il team del disagio", "Lasciare tempo al silenzio", "Preparare i supporti concordati"],
    cases: [
      {
        title: "Rispettare il tempo di ingresso", habit: 1,
        action: "Quando la persona si ferma sulla soglia, lascia spazio. Concorda che un solo operatore si proponga come interlocutore.",
        example: "Possiamo restare qui un momento. Ti va che aspetti con te o preferisci un po’ di spazio?",
        indicator: "La persona può prendersi tempo senza ricevere altri inviti a entrare da più operatori."
      },
      {
        title: "Offrire un’alternativa all’attesa", habit: 2,
        action: "Verifica quali stimoli puoi ridurre, offri un luogo più tranquillo e comunica al team dove trovare la persona.",
        example: "Possiamo abbassare il volume. Se preferisci, c’è anche un posto più tranquillo dove aspettare.",
        indicator: "La persona può scegliere un’alternativa concreta, e chi conduce la visita sa dove raggiungerla."
      }
    ],
    check: "Quale passaggio dipende ancora dalla presenza del collega più esperto?"
  },
  {
    empathy: "In seduta, il criterio è quanto la persona può prevedere il gesto, esprimere una preferenza e ottenere una modifica concreta quando chiede di fermarsi.",
    habits: ["Anticipare il prossimo gesto", "Adattare parole e ritmo", "Dare seguito ai segnali non verbali", "Lasciare tempo di risposta", "Concordare il ruolo del caregiver", "Cambiare approccio se serve"],
    cases: [
      {
        title: "Dare seguito al segnale di stop", habit: 2,
        action: "Riconosci lo stop. Ripresenta il gesto in modo graduale solo quando la persona indica di volerlo considerare.",
        example: "Mi fermo. Preferisci guardare lo specchietto da qui, oppure lasciarlo per un altro momento?",
        indicator: "Il segnale di stop modifica ciò che accade, e la persona può esprimere se e come proseguire."
      },
      {
        title: "Mostrare un passaggio alla volta", habit: 0,
        action: "Mostra il primo gesto con il supporto che la persona usa. Concorda come potrà chiedere una pausa e attendi una risposta.",
        example: "In questa immagine c’è quello che ti propongo adesso. Come vuoi farmi sapere se vuoi fermarti?",
        indicator: "Prima del gesto la persona dispone di un’anticipazione accessibile e di un modo per intervenire."
      }
    ],
    check: "Quale tuo comportamento cambierebbe se la persona usasse il segnale di stop concordato?"
  },
  {
    empathy: "Nelle criticità, il criterio è se il team riconosce il disagio, dà seguito al segnale e rende condivisibili gli adattamenti utili alla prossima visita.",
    habits: ["Riconoscere precocemente il disagio", "Dare priorità alla pausa e all’ambiente", "Lasciare tempo per rivalutare", "Considerare risposte non coercitive", "Rivedere l’episodio con il team", "Pianificare gli adattamenti successivi"],
    cases: [
      {
        title: "Coordinarsi durante una pausa", habit: 1,
        action: "Rispondi alla richiesta di pausa secondo le procedure del servizio. Coordina i ruoli e verifica con la persona prima di riprendere.",
        example: "Facciamo una pausa. Io resto qui con te. Dimmi quando vuoi parlare di come proseguire.",
        indicator: "Durante la pausa è chiaro chi parla con la persona, chi supporta il team e quando si rivaluterà la situazione."
      },
      {
        title: "Trasferire ciò che ha aiutato", habit: 4,
        action: "Nella consegna descrivi il segnale osservato, ciò che ha aiutato e un adattamento concordato per la prossima visita.",
        example: "Dopo l’interruzione, aspettare in un ambiente più tranquillo ha aiutato. Prima della prossima visita concordiamo dove fare una pausa.",
        indicator: "Il prossimo operatore ritrova una descrizione concreta e può preparare l’adattamento prima dell’arrivo."
      }
    ],
    check: "Quale elemento dell’organizzazione rende più difficile rispettare una richiesta di pausa?"
  },
  {
    empathy: "Al congedo, il criterio è se la persona può riconoscere e concordare il prossimo passo e se il team ritrova ciò che ha facilitato la visita.",
    habits: ["Fare una restituzione accessibile", "Concordare il prossimo contatto", "Registrare ciò che ha aiutato", "Restituire anche ciò che ha funzionato", "Rispettare preferenze e dignità", "Chiedere un riscontro sull’esperienza"],
    cases: [
      {
        title: "Concordare il prossimo passo dopo una difficoltà", habit: 0,
        action: "Riconosci un passaggio difficile e concorda una modifica specifica che la persona possa ritrovare alla visita successiva.",
        example: "Oggi questo passaggio è stato difficile. La prossima volta preferisci che lo anticipiamo con un’immagine, o pensi a un altro aiuto?",
        indicator: "La persona o chi la supporta sa dire che cosa verrà provato di diverso la prossima volta."
      },
      {
        title: "Lasciare una consegna che il team possa usare", habit: 2,
        action: "Registra quale adattamento ha funzionato e in quale passaggio della visita è stato utile.",
        example: "Abbiamo mostrato la sequenza prima di iniziare. Per il secondo passaggio abbiamo usato la pausa concordata.",
        indicator: "Un collega che non ha partecipato alla visita sa quali adattamenti riproporre e in quale momento."
      }
    ],
    check: "Quale informazione chiederebbe il prossimo operatore, se non fosse presente oggi?"
  }
];
