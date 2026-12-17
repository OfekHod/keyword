// KeyWord, Greek course: the vocabulary, A1 up to A2, for an English speaker.
// One line per word:  Greek | English meanings (";" between them, the main one first) | difficulty 1-3 | other accepted answers (";" between them)
// A noun is written with its definite article (ο σκύλος, η γάτα, το σπίτι, οι γονείς, τα γυαλιά); everything else has none.
// A verb is given in the 1st person singular of the present, the dictionary form of Greek (μιλάω).
// The other accepted answers are other spellings and forms (μιλώ for μιλάω, χτες for χθες) and the feminine of a person (φίλη).
// Each word becomes { id, de, art, en, lvl, topic, diff, deAlt, tr, fem }: art is the article, de is the word typed after it,
// tr is the whole word in Latin letters with its stress marked (to spíti, i gáta, miláo), fem is true for a feminine noun.
// Check the list with: node el-check.js
(function (root) {
  const list = [], ids = {};
  // Plural-only nouns (οι ...) that are feminine; every other οι noun is masculine, every τα noun neuter.
  const FEM_PL = { 'διακοπές': 1, 'γαρίδες': 1, 'φακές': 1, 'τηγανητές πατάτες': 1, 'εκλογές': 1, 'εξετάσεις': 1, 'αποσκευές': 1, 'εκπτώσεις': 1, 'ειδήσεις': 1 };
  const NOT_NOUN = { 'τα λέμε': 1 };   // starts like an article but is not a noun (see you)
  function parts(s) { return s ? s.split(';').map(function (x) { return x.trim(); }).filter(Boolean) : []; }

  // Greek -> Latin letters, by today's pronunciation, the stress kept as an acute accent:
  // ου ou, αι e, ει/οι/υι/η/υ i, αυ/ευ av/ev (af/ef before a voiceless sound), β v, γ g, δ d, θ th, ξ x, χ ch, ψ ps,
  // μπ/ντ/γκ b/d/g at the start of a word or after a consonant and mb/nd/ng after a vowel, γγ ng.
  const VOW = { 'α': 'a', 'ά': 'á', 'ε': 'e', 'έ': 'é', 'η': 'i', 'ή': 'í', 'ι': 'i', 'ί': 'í', 'ϊ': 'i', 'ΐ': 'í', 'ο': 'o', 'ό': 'ó', 'υ': 'i', 'ύ': 'í', 'ϋ': 'i', 'ΰ': 'í', 'ω': 'o', 'ώ': 'ó' };
  const CON = { 'β': 'v', 'γ': 'g', 'δ': 'd', 'ζ': 'z', 'θ': 'th', 'κ': 'k', 'λ': 'l', 'μ': 'm', 'ν': 'n', 'ξ': 'x', 'π': 'p', 'ρ': 'r', 'σ': 's', 'ς': 's', 'τ': 't', 'φ': 'f', 'χ': 'ch', 'ψ': 'ps' };
  const DI = { 'ου': 'ou', 'ού': 'oú', 'αι': 'e', 'αί': 'é', 'ει': 'i', 'εί': 'í', 'οι': 'i', 'οί': 'í', 'υι': 'i', 'υί': 'í' };
  const AU = { 'α': 'a', 'ά': 'á', 'ε': 'e', 'έ': 'é', 'η': 'i', 'ή': 'í' }, STRESSED = { 'a': 'á', 'e': 'é', 'i': 'í' };
  const VOICELESS = 'θκξπστφχψ', LETTER = /[α-ωάέήίόύώϊϋΐΰ]/, VOWEL = /[αεηιουωάέήίόύώϊϋΐΰ]/;
  function translit(s) {
    const low = s.toLowerCase();
    let out = '', i = 0;
    while (i < low.length) {
      const c = low[i], n = low[i + 1] || '', two = c + n, start = i === 0 || !LETTER.test(low[i - 1]);
      const cons = !start && !VOWEL.test(low[i - 1]);   // after a consonant: no nasal sound (κάμπινγκ kámbing)
      let r, k = 2;
      if (DI[two]) r = DI[two];
      else if (AU[c] && (n === 'υ' || n === 'ύ')) {
        const after = low[i + 2] || '', v = n === 'ύ' ? STRESSED[AU[c]] : AU[c];
        r = v + (!LETTER.test(after) || VOICELESS.indexOf(after) >= 0 ? 'f' : 'v');
      }
      else if (two === 'μπ') r = start || cons ? 'b' : 'mb';
      else if (two === 'ντ') r = start || cons ? 'd' : 'nd';
      else if (two === 'γκ') r = start || cons ? 'g' : 'ng';
      else if (two === 'γγ') r = 'ng';
      else {
        k = 1;
        if (c === 'γ' && (n === 'χ' || n === 'ξ')) r = 'n';
        else r = VOW[c] !== undefined ? VOW[c] : CON[c] !== undefined ? CON[c] : c;
      }
      if (s[i] !== c) r = r.charAt(0).toUpperCase() + r.slice(1);   // a capital letter (η Ελλάδα)
      out += r;
      i += k;
    }
    return out;
  }

  function t(topic, text) {
    text.trim().split('\n').forEach(function (line) {
      const p = line.split('|').map(function (s) { return s.trim(); });
      const m = NOT_NOUN[p[0]] ? null : /^(ο|η|το|οι|τα) (.+)$/.exec(p[0]);
      const de = m ? m[2] : p[0], en = parts(p[1]), art = m ? m[1] : '';
      const w = { id: de, de: de, art: art, en: en, lvl: 'A2', topic: topic, diff: +p[2], deAlt: parts(p[3]), tr: translit(p[0]),
        fem: art === 'η' || (art === 'οι' && !!FEM_PL[de]) };
      if (p.length < 3 || p.length > 4) w.fields = p.length;   // a wrong number of fields: el-check.js reports it
      if (ids[w.id]) w.id = de + '~' + en[0];   // two words written alike (ο σύζυγος, η σύζυγος)
      ids[w.id] = true;
      list.push(w);
    });
  }

  t('Numbers', `
μηδέν | zero | 1
ένα | one | 1 | ένας; μία; μια
δύο | two | 1 | δυο
τρία | three | 1 | τρεις
τέσσερα | four | 1 | τέσσερις
πέντε | five | 1
έξι | six | 1
εφτά | seven | 1 | επτά
οχτώ | eight | 1 | οκτώ
εννιά | nine | 1 | εννέα
δέκα | ten | 1
έντεκα | eleven | 1
δώδεκα | twelve | 1
δεκατρία | thirteen | 2 | δεκατρείς
δεκατέσσερα | fourteen | 2 | δεκατέσσερις
δεκαπέντε | fifteen | 2
δεκαέξι | sixteen | 2 | δεκάξι
δεκαεφτά | seventeen | 2 | δεκαεπτά
δεκαοχτώ | eighteen | 2 | δεκαοκτώ
δεκαεννιά | nineteen | 2 | δεκαεννέα
είκοσι | twenty | 1
είκοσι ένα | twenty-one | 2 | εικοσιένα
τριάντα | thirty | 2
σαράντα | forty | 2
πενήντα | fifty | 2
εξήντα | sixty | 2
εβδομήντα | seventy | 2
ογδόντα | eighty | 2
ενενήντα | ninety | 2
εκατό | hundred | 1 | εκατόν
διακόσια | two hundred | 3
χίλια | thousand | 1
το εκατομμύριο | million | 3
πρώτος | first | 1 | πρώτη; πρώτο
δεύτερος | second (order) | 1 | δεύτερη; δεύτερο
τρίτος | third | 2 | τρίτη; τρίτο
τέταρτος | fourth | 2 | τέταρτη
πέμπτος | fifth | 2 | πέμπτη; πέμπτο
έκτος | sixth | 3 | έκτη; έκτο
τελευταίος | last | 1 | τελευταία; τελευταίο
ο αριθμός | number | 1
το μισό | half | 2
το τέταρτο | quarter | 2
το ζευγάρι | pair; couple | 2
η ντουζίνα | dozen | 3
διπλός | double | 3 | διπλή; διπλό
τοις εκατό | percent | 3
`);

  t('Time', `
ο χρόνος | time; year | 1
η ώρα | hour; time (of day) | 1
το λεπτό | minute | 1
το δευτερόλεπτο | second (time) | 2
η μέρα | day | 1 | ημέρα
η εβδομάδα | week | 1 | βδομάδα
ο μήνας | month | 1
η χρονιά | year (as a period) | 1 | έτος
ο αιώνας | century | 3
η δεκαετία | decade | 3
το πρωί | morning | 1
το μεσημέρι | noon; midday | 2
το απόγευμα | afternoon | 1
το βράδυ | evening | 1
η νύχτα | night | 1
τα μεσάνυχτα | midnight | 2
σήμερα | today | 1
αύριο | tomorrow | 1
χθες | yesterday | 1 | χτες
προχθές | the day before yesterday | 3 | προχτές
μεθαύριο | the day after tomorrow | 3
απόψε | tonight | 2
τώρα | now | 1
νωρίς | early | 1
αργά | late; slowly | 1
αργότερα | later | 1
μετά | afterwards; then | 1
αμέσως | immediately; right away | 2
σύντομα | soon | 2
ήδη | already | 2 | κιόλας
ακόμα | still; yet; even | 1 | ακόμη
πια | anymore; no longer | 3
κάθε μέρα | every day | 1
η Δευτέρα | Monday | 1
η Τρίτη | Tuesday | 1
η Τετάρτη | Wednesday | 1
η Πέμπτη | Thursday | 1
η Παρασκευή | Friday | 1
το Σάββατο | Saturday | 1
η Κυριακή | Sunday | 1
το Σαββατοκύριακο | weekend | 1
ο Ιανουάριος | January | 1 | Γενάρης
ο Φεβρουάριος | February | 1 | Φλεβάρης
ο Μάρτιος | March | 1 | Μάρτης
ο Απρίλιος | April | 1 | Απρίλης
ο Μάιος | May (month) | 1 | Μάης
ο Ιούνιος | June | 1 | Ιούνης
ο Ιούλιος | July | 1 | Ιούλης
ο Αύγουστος | August | 1
ο Σεπτέμβριος | September | 1 | Σεπτέμβρης
ο Οκτώβριος | October | 1 | Οκτώβρης
ο Νοέμβριος | November | 1 | Νοέμβρης
ο Δεκέμβριος | December | 1 | Δεκέμβρης
η άνοιξη | spring (season) | 1
το καλοκαίρι | summer | 1
το φθινόπωρο | autumn; fall | 1
ο χειμώνας | winter | 1
η εποχή | season; era | 2
το ρολόι | clock; watch | 1
το ημερολόγιο | calendar; diary | 2
η ημερομηνία | date (calendar) | 2
τα γενέθλια | birthday | 1
η γιορτή | name day; celebration | 2
τα Χριστούγεννα | Christmas | 1
το Πάσχα | Easter | 2
η Πρωτοχρονιά | New Year's Day | 2
το παρελθόν | past | 3
το μέλλον | future | 2
το παρόν | present (time) | 3
η αρχή | beginning; start | 2
το τέλος | end | 1
η στιγμή | moment | 2
και μισή | half past | 2
και τέταρτο | quarter past | 2
παρά τέταρτο | quarter to | 2
`);

  t('Family', `
η οικογένεια | family | 1
ο πατέρας | father | 1
η μητέρα | mother | 1 | μάνα
οι γονείς | parents | 1
ο γιος | son | 1
η κόρη | daughter | 1
το παιδί | child | 1
ο αδερφός | brother | 1 | αδελφός
η αδερφή | sister | 1 | αδελφή
τα αδέρφια | siblings; brothers and sisters | 2 | αδέλφια
ο παππούς | grandfather | 1
η γιαγιά | grandmother | 1
ο εγγονός | grandson; grandchild | 2
η εγγονή | granddaughter | 2
ο θείος | uncle | 1
η θεία | aunt | 1
ο ξάδερφος | cousin (male) | 2 | ξάδελφος
η ξαδέρφη | cousin (female) | 2 | ξαδέλφη
ο ανιψιός | nephew | 3
η ανιψιά | niece | 3
ο σύζυγος | husband; spouse | 2
η σύζυγος | wife | 2
ο μπαμπάς | dad | 1
η μαμά | mum; mom | 1
ο πεθερός | father-in-law | 3
η πεθερά | mother-in-law | 3
ο γαμπρός | groom; son-in-law | 3
η νύφη | bride; daughter-in-law | 3
ο γάμος | wedding; marriage | 2
το μωρό | baby | 1
τα δίδυμα | twins | 3
ο συγγενής | relative | 3
ο νονός | godfather | 3
η νονά | godmother | 3
παντρεμένος | married | 2 | παντρεμένη
χωρισμένος | divorced; separated | 3 | χωρισμένη; διαζευγμένος
`);

  t('People', `
ο άνθρωπος | person; human being | 1
οι άνθρωποι | people | 1
ο άντρας | man; husband | 1 | άνδρας
η γυναίκα | woman; wife | 1
το αγόρι | boy; boyfriend | 1
το κορίτσι | girl; girlfriend | 1
ο φίλος | friend | 1 | φίλη
ο κύριος | Mr; gentleman; sir | 1
η κυρία | Mrs; lady; madam | 1
η δεσποινίς | Miss | 3
ο γείτονας | neighbour | 2 | γειτόνισσα
ο ενήλικας | adult | 3
ο έφηβος | teenager | 3 | έφηβη
ο ηλικιωμένος | elderly person | 3 | ηλικιωμένη
η ηλικία | age | 2
το όνομα | name | 1
το επώνυμο | surname | 2
ο γνωστός | acquaintance | 3 | γνωστή
ο ξένος | foreigner; stranger | 2 | ξένη
ο επισκέπτης | visitor; guest | 2 | επισκέπτρια
ο σύντροφος | partner | 3
ο κάτοικος | inhabitant; resident | 3
ο εχθρός | enemy | 3
`);

  t('Body', `
το σώμα | body | 1
το κεφάλι | head | 1
τα μαλλιά | hair | 1
το πρόσωπο | face | 1
το μάτι | eye | 1
το αυτί | ear | 1
η μύτη | nose | 1
το στόμα | mouth | 1
το δόντι | tooth | 1
η γλώσσα | tongue; language | 1
τα χείλη | lips | 2
ο λαιμός | neck; throat | 1
ο ώμος | shoulder | 2
το χέρι | hand; arm | 1
το μπράτσο | arm (upper) | 3
το δάχτυλο | finger; toe | 1 | δάκτυλο
το νύχι | nail (finger) | 3
το στήθος | chest | 2
η κοιλιά | belly; tummy | 2
το στομάχι | stomach | 2
η πλάτη | back (body) | 1
η μέση | waist; middle | 2
το πόδι | foot; leg | 1
το γόνατο | knee | 2
ο αγκώνας | elbow | 3
ο αστράγαλος | ankle | 3
η καρδιά | heart | 1
το αίμα | blood | 2
το κόκαλο | bone | 2
το δέρμα | skin; leather | 2
το φρύδι | eyebrow | 3
το μάγουλο | cheek | 3
το πηγούνι | chin | 3
τα γένια | beard | 2
το μουστάκι | moustache | 3
ο εγκέφαλος | brain | 3
ο πνεύμονας | lung | 3
η φωνή | voice | 2
το μέτωπο | forehead | 3
`);

  t('Health', `
η υγεία | health | 1
υγιής | healthy | 2
άρρωστος | ill; sick | 1 | άρρωστη
ο γιατρός | doctor | 1 | γιατρίνα
ο νοσηλευτής | nurse | 2 | νοσηλεύτρια; νοσοκόμος; νοσοκόμα
το νοσοκομείο | hospital | 1
το φαρμακείο | pharmacy; chemist's | 1
ο φαρμακοποιός | pharmacist | 3
το φάρμακο | medicine; drug | 1
το χάπι | pill; tablet | 2
ο πόνος | pain; ache | 1
ο πονοκέφαλος | headache | 2
ο πυρετός | fever; temperature | 2
το κρύωμα | cold (illness) | 2
η γρίπη | flu | 2
ο βήχας | cough | 2
η αλλεργία | allergy | 2
η πληγή | wound | 3
το τραύμα | injury | 3
το ατύχημα | accident | 2
το ασθενοφόρο | ambulance | 2
η συνταγή | prescription; recipe | 2
το ραντεβού | appointment; date | 1
ο οδοντίατρος | dentist | 2
ο ασθενής | patient | 2
η εξέταση | examination; check-up | 3
η ένεση | injection | 3
ο επίδεσμος | bandage | 3
η ασπιρίνη | aspirin | 2
το θερμόμετρο | thermometer | 2
το σιρόπι | syrup | 3
ο καρκίνος | cancer | 3
πονάω | to hurt; to ache | 1 | πονώ
βήχω | to cough | 2
φτερνίζομαι | to sneeze | 3
αναπνέω | to breathe | 2
ξεκουράζομαι | to rest | 2
ζαλίζομαι | to feel dizzy | 3
κάνω εμετό | to vomit; to throw up | 3
γίνομαι καλά | to get better; to recover | 2
θεραπεύω | to cure; to heal | 3
`);

  t('Food', `
το φαγητό | food; meal | 1
το ψωμί | bread | 1
το βούτυρο | butter | 1
το τυρί | cheese | 1
η φέτα | feta; slice | 1
το αυγό | egg | 1
το γιαούρτι | yoghurt; yogurt | 1
το μέλι | honey | 1
η μαρμελάδα | jam | 2
η ζάχαρη | sugar | 1
το αλάτι | salt | 1
το πιπέρι | pepper (spice) | 2
το λάδι | oil; olive oil | 1
το ξίδι | vinegar | 2
το κρέας | meat | 1
το κοτόπουλο | chicken (meat) | 1
το χοιρινό | pork | 2
το μοσχάρι | beef; veal | 2
το αρνί | lamb | 2
το λουκάνικο | sausage | 2
το ζαμπόν | ham | 2
το μπέικον | bacon | 3
ο κιμάς | mince; minced meat | 3
οι κεφτέδες | meatballs | 2
το μπιφτέκι | beef patty | 3
το ψάρι | fish | 1
το καλαμάρι | squid | 3
το χταπόδι | octopus | 3
οι γαρίδες | prawns; shrimp | 3
τα θαλασσινά | seafood | 2
το ρύζι | rice | 1
τα μακαρόνια | pasta; spaghetti | 1
η πατάτα | potato | 1
οι τηγανητές πατάτες | chips; French fries | 2
η σαλάτα | salad | 1
η σούπα | soup | 1
η πίτσα | pizza | 1
το σάντουιτς | sandwich | 1
το τοστ | toasted sandwich; toast | 2
η ομελέτα | omelette | 2
η τυρόπιτα | cheese pie | 2
η σπανακόπιτα | spinach pie | 3
ο μουσακάς | moussaka | 2
το σουβλάκι | souvlaki; kebab | 1
ο γύρος | gyros | 2
το χάμπουργκερ | hamburger | 2 | μπέργκερ
το τζατζίκι | tzatziki | 2
τα λαχανικά | vegetables | 1
η ντομάτα | tomato | 1 | τομάτα
το αγγούρι | cucumber | 2
το κρεμμύδι | onion | 2
το σκόρδο | garlic | 2
το καρότο | carrot | 1
η πιπεριά | pepper (vegetable) | 2
το μαρούλι | lettuce | 2
το λάχανο | cabbage | 3
το σπανάκι | spinach | 3
η μελιτζάνα | aubergine; eggplant | 2
το κολοκυθάκι | courgette; zucchini | 3
τα φασόλια | beans | 2
οι φακές | lentils | 3
τα μανιτάρια | mushrooms | 2
το καλαμπόκι | corn; maize | 3
η ελιά | olive; olive tree | 1
τα χόρτα | wild greens | 3
τα φρούτα | fruit | 1
το μήλο | apple | 1
η μπανάνα | banana | 1
το πορτοκάλι | orange (fruit) | 1
το λεμόνι | lemon | 1
το σταφύλι | grapes | 2
η φράουλα | strawberry | 2
το καρπούζι | watermelon | 2
το πεπόνι | melon | 2
το αχλάδι | pear | 2
το ροδάκινο | peach | 2
το κεράσι | cherry | 3
το βερίκοκο | apricot | 3
το σύκο | fig | 3
ο ανανάς | pineapple | 2
το μανταρίνι | tangerine; mandarin | 3
το καρύδι | walnut | 3
το αμύγδαλο | almond | 3
το γλυκό | sweet; dessert | 1
η σοκολάτα | chocolate | 1
το κέικ | cake | 1
η τούρτα | birthday cake; gateau | 2
το παγωτό | ice cream | 1
το μπισκότο | biscuit; cookie | 2
ο μπακλαβάς | baklava | 3
οι λουκουμάδες | honey puffs; doughnuts | 3
το κουλούρι | sesame bread ring | 3
τα δημητριακά | cereal | 2
το αλεύρι | flour | 3
η κρέμα | cream | 2
η σάλτσα | sauce | 2
η μουστάρδα | mustard | 3
η κέτσαπ | ketchup | 2
η μαγιονέζα | mayonnaise | 3
`);

  t('Drinks', `
το νερό | water | 1
το γάλα | milk | 1
ο καφές | coffee | 1
το τσάι | tea | 1
ο χυμός | juice | 1
το κρασί | wine | 1
η μπίρα | beer | 1
το ποτό | drink (usually alcoholic) | 1
το ούζο | ouzo | 2
το τσίπουρο | tsipouro | 3
η πορτοκαλάδα | orangeade; orange soda | 2
η λεμονάδα | lemonade | 2
το αναψυκτικό | soft drink | 2
ο φραπές | frappe (iced coffee) | 2
ο ελληνικός καφές | Greek coffee | 2
το μεταλλικό νερό | mineral water | 2
ο πάγος | ice | 2
`);

  t('Eating', `
το πρωινό | breakfast | 1
το μεσημεριανό | lunch | 1
το βραδινό | dinner; supper | 1 | δείπνο
το εστιατόριο | restaurant | 1
η ταβέρνα | taverna; tavern | 1
ο σερβιτόρος | waiter | 2 | σερβιτόρα
ο μάγειρας | cook; chef | 2 | μαγείρισσα
ο κατάλογος | menu; list | 2 | μενού
ο λογαριασμός | bill; check; account | 1
το φιλοδώρημα | tip | 3 | πουρμπουάρ
το πιάτο | plate; dish | 1
το ποτήρι | glass (for drinking) | 1
το φλιτζάνι | cup | 1 | κούπα
το μαχαίρι | knife | 1
το πιρούνι | fork | 1
το κουτάλι | spoon | 1
η χαρτοπετσέτα | napkin; serviette | 2
το μπουκάλι | bottle | 1
ο μεζές | snack; meze | 2
τα ορεκτικά | starters | 3
το κυρίως πιάτο | main course | 3
το επιδόρπιο | dessert | 3
η πείνα | hunger | 3
ο χορτοφάγος | vegetarian | 2 | χορτοφάγα
πεινάω | to be hungry | 1 | πεινώ
διψάω | to be thirsty | 1 | διψώ
νόστιμος | tasty; delicious | 1 | νόστιμη; νόστιμο
γλυκός | sweet (taste) | 1 | γλυκιά; γλυκό
αλμυρός | salty | 2 | αλμυρή; αλμυρό
πικρός | bitter | 3 | πικρή; πικρό
ξινός | sour | 3 | ξινή; ξινό
καυτερός | spicy; hot (spicy) | 2 | καυτερή; καυτερό; πικάντικος
φρέσκος | fresh | 1 | φρέσκια; φρέσκο
ωμός | raw | 3 | ωμή; ωμό
ψητός | grilled; roasted | 2 | ψητή; ψητό
τηγανητός | fried | 2 | τηγανητή; τηγανητό
βραστός | boiled | 3 | βραστή; βραστό
`);

  t('Home', `
το σπίτι | house; home | 1
το διαμέρισμα | flat; apartment | 1
το δωμάτιο | room | 1
η κουζίνα | kitchen; cooker | 1
το μπάνιο | bathroom; bath | 1
η τουαλέτα | toilet | 1
το σαλόνι | living room | 1
η κρεβατοκάμαρα | bedroom | 1 | υπνοδωμάτιο
η τραπεζαρία | dining room | 2
ο διάδρομος | corridor; hallway | 2
η πόρτα | door | 1
το παράθυρο | window | 1
ο τοίχος | wall | 2
το πάτωμα | floor | 2
το ταβάνι | ceiling | 3
η σκάλα | stairs; ladder | 1
ο όροφος | storey; floor (level) | 2
το ισόγειο | ground floor | 2
το υπόγειο | basement | 3
το μπαλκόνι | balcony | 1
η αυλή | yard; courtyard | 2
ο κήπος | garden | 1
η στέγη | roof | 2
η ταράτσα | roof terrace | 3
το γκαράζ | garage | 2
το κλειδί | key | 1
η κλειδαριά | lock | 3
το κουδούνι | doorbell; bell | 2
το φως | light | 1
το ρεύμα | electricity; current | 2
η θέρμανση | heating | 3
το κλιματιστικό | air conditioner | 2
το νοίκι | rent | 2 | ενοίκιο
ο ιδιοκτήτης | owner; landlord | 3 | ιδιοκτήτρια
η διεύθυνση | address; management | 1
ο φούρνος | oven; bakery | 1
το ψυγείο | fridge; refrigerator | 1
το πλυντήριο | washing machine | 2
το πλυντήριο πιάτων | dishwasher | 3
η σκούπα | broom; vacuum cleaner | 2
τα σκουπίδια | rubbish; garbage | 2
η βρύση | tap; faucet | 2
το ντους | shower | 1
η μπανιέρα | bathtub | 3
ο νεροχύτης | sink | 3
`);

  t('Furniture', `
τα έπιπλα | furniture | 2
το τραπέζι | table | 1
η καρέκλα | chair | 1
ο καναπές | sofa; couch | 1
η πολυθρόνα | armchair | 2
το κρεβάτι | bed | 1
η ντουλάπα | wardrobe; closet | 2
το ντουλάπι | cupboard; cabinet | 2
το συρτάρι | drawer | 2
το ράφι | shelf | 2
η βιβλιοθήκη | bookcase; library | 2
το γραφείο | office; desk | 1
η λάμπα | lamp; light bulb | 2
ο καθρέφτης | mirror | 1 | καθρέπτης
το χαλί | carpet; rug | 2
η κουρτίνα | curtain | 2
το μαξιλάρι | pillow; cushion | 2
η κουβέρτα | blanket | 2
το σεντόνι | sheet (bed) | 3
η πετσέτα | towel | 1
το σαπούνι | soap | 1
το σαμπουάν | shampoo | 2
η οδοντόβουρτσα | toothbrush | 2
η οδοντόπαστα | toothpaste | 2
η χτένα | comb | 3
η βούρτσα | brush | 3
το ξυράφι | razor | 3
το χαρτί υγείας | toilet paper | 2
η κατσαρόλα | saucepan; pot | 2
το τηγάνι | frying pan | 2
το βάζο | vase; jar | 3
το κερί | candle | 3
ο πίνακας | painting; picture; board | 2
η φωτογραφία | photograph; photo | 1
το κουτί | box | 1
το καλάθι | basket | 2
ο κάδος | bin | 3
το ψαλίδι | scissors | 2
το σίδερο | iron (for clothes) | 3
η κανάτα | jug | 3
`);

  t('Clothes', `
τα ρούχα | clothes | 1
το πουκάμισο | shirt | 1
το μπλουζάκι | T-shirt | 1
η μπλούζα | top; blouse; jumper | 1
το παντελόνι | trousers; pants | 1
το τζιν | jeans | 1
η φούστα | skirt | 1
το φόρεμα | dress | 1
το σακάκι | jacket (suit) | 2
το μπουφάν | jacket | 1
το παλτό | coat | 1
το πουλόβερ | sweater; pullover | 2
το κοστούμι | suit | 2
η γραβάτα | tie | 2
η ζώνη | belt; zone | 2
το παπούτσι | shoe | 1
η κάλτσα | sock | 1
η μπότα | boot | 2
τα αθλητικά | trainers; sneakers | 2
το σανδάλι | sandal | 2 | πέδιλο
η παντόφλα | slipper | 2
το καπέλο | hat | 1
ο σκούφος | woolly hat; beanie | 3
το κασκόλ | scarf | 2 | φουλάρι
το γάντι | glove | 2
τα γυαλιά | glasses | 1
τα γυαλιά ηλίου | sunglasses | 2
το μαγιό | swimsuit | 2
το σορτς | shorts | 2
η πιτζάμα | pyjamas; pajamas | 2
τα εσώρουχα | underwear | 2
η φόρμα | tracksuit | 3
η τσέπη | pocket | 2
το κουμπί | button | 2
το μέγεθος | size | 2 | νούμερο
η τσάντα | bag; handbag | 1
το πορτοφόλι | wallet; purse | 1
το δαχτυλίδι | ring | 2
το κολιέ | necklace | 3
το σκουλαρίκι | earring | 3
το βραχιόλι | bracelet | 3
η μόδα | fashion | 2
φοράω | to wear; to put on | 1 | φορώ
βγάζω | to take off; to take out | 2
ντύνομαι | to get dressed | 2
δοκιμάζω | to try on; to try; to taste | 2
στενός | tight; narrow | 2 | στενή; στενό
φαρδύς | loose; wide | 2 | φαρδιά; φαρδύ
μάλλινος | woollen | 3 | μάλλινη; μάλλινο
βαμβακερός | cotton (made of) | 3 | βαμβακερή; βαμβακερό
`);

  t('Colours', `
το χρώμα | colour; color; paint | 1
άσπρος | white | 1 | λευκός; άσπρη; άσπρο
μαύρος | black | 1 | μαύρη; μαύρο
κόκκινος | red | 1 | κόκκινη; κόκκινο
μπλε | blue | 1
πράσινος | green | 1 | πράσινη; πράσινο
κίτρινος | yellow | 1 | κίτρινη; κίτρινο
πορτοκαλί | orange (colour) | 1
ροζ | pink | 1
μωβ | purple | 1
καφέ | brown | 1
γκρι | grey; gray | 1
γαλάζιος | light blue; sky blue | 2 | γαλάζια; γαλάζιο
χρυσός | gold; golden | 2 | χρυσή; χρυσό
ασημένιος | silver | 3 | ασημένια; ασημένιο
σκούρος | dark (colour) | 2 | σκούρα; σκούρο
ανοιχτός | open; light (colour) | 1 | ανοιχτή; ανοιχτό; ανοικτός
`);

  t('City', `
η πόλη | city; town | 1
το χωριό | village | 1
ο δρόμος | street; road; way | 1
η οδός | street (in an address) | 3
η λεωφόρος | avenue | 3
η πλατεία | square | 1
η γειτονιά | neighbourhood; neighborhood | 2
το κέντρο | centre; center | 1
το πεζοδρόμιο | pavement; sidewalk | 3
ο πεζόδρομος | pedestrian street | 3
η γωνία | corner | 2
το φανάρι | traffic light | 2
η διάβαση | pedestrian crossing; crosswalk | 3
η γέφυρα | bridge | 2
το πάρκο | park | 1
η τράπεζα | bank | 1
το ταχυδρομείο | post office | 2
η αστυνομία | police | 1
η εκκλησία | church | 1
το μουσείο | museum | 1
το θέατρο | theatre; theater | 1
ο κινηματογράφος | cinema; movie theater | 2 | σινεμά
η καφετέρια | cafe; coffee shop | 1
το καφενείο | traditional coffee house | 2
το μπαρ | bar | 1
το περίπτερο | kiosk | 2
το γήπεδο | stadium; pitch | 2
το γυμναστήριο | gym | 2
η πισίνα | swimming pool | 2
το δημαρχείο | town hall | 3
το κτίριο | building | 2 | κτήριο
ο ουρανοξύστης | skyscraper | 3
ο πύργος | tower | 3
το κάστρο | castle | 3
ο ναός | temple | 3
το άγαλμα | statue | 3
το σιντριβάνι | fountain | 3
το πάρκινγκ | car park; parking | 2
η κίνηση | traffic; movement | 2
το νεκροταφείο | cemetery | 3
η φυλακή | prison | 3
η πυροσβεστική | fire brigade | 3
το κομμωτήριο | hairdresser's | 3
το εργοστάσιο | factory | 2
η πρωτεύουσα | capital (city) | 2
`);

  t('Transport', `
το αυτοκίνητο | car | 1 | αμάξι
το λεωφορείο | bus | 1
το τρένο | train | 1
το μετρό | metro; underground; subway | 1
το τραμ | tram | 2
το ταξί | taxi | 1
το αεροπλάνο | plane; aeroplane; airplane | 1
το πλοίο | ship | 1 | καράβι
το φέρι | ferry | 2 | φεριμπότ
η βάρκα | boat | 2
το ποδήλατο | bicycle; bike | 1
η μηχανή | motorbike; machine; engine | 2 | μηχανάκι
το φορτηγό | lorry; truck | 2
το τρόλεϊ | trolleybus | 3
η στάση | stop (bus stop) | 1
ο σταθμός | station | 1
το αεροδρόμιο | airport | 1
το λιμάνι | port; harbour | 1
το εισιτήριο | ticket | 1
ο οδηγός | driver; guide (book) | 1
ο επιβάτης | passenger | 2 | επιβάτρια
ο πεζός | pedestrian | 3
το δίπλωμα | driving licence; diploma | 2
η βενζίνη | petrol; gasoline | 2
το βενζινάδικο | petrol station; gas station | 3
ο αυτοκινητόδρομος | motorway; highway | 3 | εθνική οδός
η διαδρομή | route; journey | 3
η πτήση | flight | 2
η αναχώρηση | departure | 2
η άφιξη | arrival | 2
η καθυστέρηση | delay | 3
η θέση | seat; place; position | 1
η ζώνη ασφαλείας | seatbelt | 3
το τιμόνι | steering wheel | 3
η ρόδα | wheel | 3 | τροχός
η ταχύτητα | speed; gear | 3
η στροφή | turn; bend | 3
δεξιά | right; to the right | 1
αριστερά | left; to the left | 1
ευθεία | straight on; straight ahead | 2 | ίσια
οδηγώ | to drive | 1
παρκάρω | to park | 2
ανεβαίνω | to go up; to get on | 2
κατεβαίνω | to go down; to get off | 2
`);

  t('Travel', `
το ταξίδι | journey; trip | 1
οι διακοπές | holidays; vacation | 1
ο τουρίστας | tourist | 1 | τουρίστρια
το ξενοδοχείο | hotel | 1
η κράτηση | booking; reservation | 2
το διαβατήριο | passport | 1
η ταυτότητα | identity card; ID | 2
η βαλίτσα | suitcase | 1
οι αποσκευές | luggage; baggage | 2
το σακίδιο | backpack; rucksack | 2
ο χάρτης | map | 1
ο ξεναγός | tour guide | 3
η παραλία | beach | 1
το κάμπινγκ | campsite; camping | 2
η σκηνή | tent; stage; scene | 3
η ρεσεψιόν | reception (desk) | 2
η πληροφορία | information | 2
η έξοδος | exit; way out | 1
η είσοδος | entrance; entry | 1
το αξιοθέατο | sight; tourist attraction | 3
η εκδρομή | excursion; outing | 2
η κρουαζιέρα | cruise | 3
η βίζα | visa | 3
το τελωνείο | customs | 3
τα σύνορα | border | 3
το ταξιδιωτικό γραφείο | travel agency | 3 | πρακτορείο
η κάρτα | card | 1
η καρτ ποστάλ | postcard | 3
το σουβενίρ | souvenir | 2 | ενθύμιο
η φωτογραφική μηχανή | camera | 2
το αντηλιακό | sunscreen; sun cream | 2
η ξαπλώστρα | sunbed; sun lounger | 3
η ομπρέλα | umbrella | 1
ο προορισμός | destination | 3
η επιστροφή | return | 2
ταξιδεύω | to travel | 1
επισκέπτομαι | to visit | 2
κάνω μπάνιο | to swim (in the sea); to have a bath | 2
χάνομαι | to get lost | 2
`);

  t('School', `
το σχολείο | school | 1
το πανεπιστήμιο | university | 1
η τάξη | class; classroom; order | 1
το μάθημα | lesson; subject | 1
ο δάσκαλος | teacher (primary school) | 1 | δασκάλα
ο καθηγητής | teacher (secondary school); professor | 1 | καθηγήτρια
ο μαθητής | pupil; student (school) | 1 | μαθήτρια
ο φοιτητής | student (university) | 1 | φοιτήτρια
το βιβλίο | book | 1
το τετράδιο | notebook; exercise book | 1
το μολύβι | pencil | 1
το στυλό | pen | 1
η γόμα | rubber; eraser | 2
ο χάρακας | ruler | 3
η κιμωλία | chalk | 3
το χαρτί | paper | 1
η σελίδα | page | 1
η λέξη | word | 1
η πρόταση | sentence; proposal | 2
η ερώτηση | question | 1
η απάντηση | answer | 1
η άσκηση | exercise | 1
η εργασία | assignment; homework; work | 2
οι εξετάσεις | exams | 2
ο βαθμός | mark; grade; degree | 2
το λάθος | mistake; error | 1
το παράδειγμα | example | 2
το λεξικό | dictionary | 1
η γραμματική | grammar | 2
το αλφάβητο | alphabet | 2
το γράμμα | letter | 1
τα μαθηματικά | mathematics; maths; math | 2
η ιστορία | history; story | 1
η γεωγραφία | geography | 2
η φυσική | physics | 3
η χημεία | chemistry | 3
η βιολογία | biology | 3
τα αγγλικά | English (language) | 1
τα ελληνικά | Greek (language) | 1
η επιστήμη | science | 2
η γνώση | knowledge | 3
το διάλειμμα | break; recess | 2
το πτυχίο | degree (university) | 3
το νηπιαγωγείο | nursery school; kindergarten | 3
το δημοτικό | primary school | 3
το γυμνάσιο | secondary school (lower, ages 12-15); middle school; junior high | 3
το λύκειο | high school; lyceum | 3
η μετάφραση | translation | 2
η σημασία | meaning; importance | 2
η προφορά | pronunciation; accent | 3
μαθαίνω | to learn | 1
διδάσκω | to teach | 2
σπουδάζω | to study (at university) | 2
διαβάζω | to read; to study | 1
γράφω | to write | 1
μεταφράζω | to translate | 3
εξηγώ | to explain | 2
επαναλαμβάνω | to repeat | 3
`);

  t('Work', `
η δουλειά | work; job | 1
το επάγγελμα | profession; occupation | 2
η εταιρεία | company; firm | 2
ο συνάδελφος | colleague | 2 | συναδέλφισσα
το αφεντικό | boss | 2
ο διευθυντής | manager; director | 2 | διευθύντρια
ο υπάλληλος | employee; clerk | 2
ο εργάτης | worker; labourer | 3 | εργάτρια
ο μισθός | salary; wage | 2
η συνάντηση | meeting | 2
η συνέντευξη | interview | 3
ο πελάτης | customer; client | 2 | πελάτισσα
ο μηχανικός | engineer; mechanic | 2
ο δικηγόρος | lawyer | 2
ο αστυνομικός | police officer; policeman | 2
ο πυροσβέστης | firefighter | 3
ο ταχυδρόμος | postman; mail carrier | 3
ο πωλητής | shop assistant; salesperson | 2 | πωλήτρια
ο αγρότης | farmer | 2 | αγρότισσα
ο ψαράς | fisherman | 3
ο ηθοποιός | actor; actress | 2
ο τραγουδιστής | singer | 2 | τραγουδίστρια
ο καλλιτέχνης | artist | 3 | καλλιτέχνιδα
ο συγγραφέας | writer; author | 2
ο δημοσιογράφος | journalist | 3
ο αρχιτέκτονας | architect | 3
ο προγραμματιστής | programmer | 3 | προγραμματίστρια
ο φούρναρης | baker | 3
ο κομμωτής | hairdresser | 3 | κομμώτρια
ο ηλεκτρολόγος | electrician | 3
ο υδραυλικός | plumber | 3
η σύνταξη | pension | 3
η απεργία | strike | 3
το σχέδιο | plan; drawing | 2
η ευθύνη | responsibility | 3
η ομάδα | team; group | 1
άνεργος | unemployed | 3 | άνεργη
`);

  t('Nature', `
η φύση | nature | 1
η θάλασσα | sea | 1
το νησί | island | 1
το βουνό | mountain | 1
ο λόφος | hill | 2
το ποτάμι | river | 1 | ποταμός
η λίμνη | lake | 1
το δάσος | forest; wood | 1
το δέντρο | tree | 1 | δένδρο
το λουλούδι | flower | 1
το τριαντάφυλλο | rose | 2
το φυτό | plant | 2
το φύλλο | leaf; sheet (of paper) | 2
το γρασίδι | grass | 2
η πέτρα | stone | 2
ο βράχος | rock | 3
η άμμος | sand | 2
η ακτή | coast; shore | 3
το κύμα | wave | 2
ο ωκεανός | ocean | 2
η γη | earth; land; ground | 2
ο κόσμος | world; people (crowd) | 1
ο ουρανός | sky | 1
το αστέρι | star | 1
το φεγγάρι | moon | 1
η σπηλιά | cave | 3
η έρημος | desert | 3
η κοιλάδα | valley | 3
το ηφαίστειο | volcano | 3
η εξοχή | countryside | 2
το χώμα | soil; dirt | 3
το περιβάλλον | environment | 2
η φωτιά | fire | 1
`);

  t('Weather', `
ο καιρός | weather | 1
ο ήλιος | sun | 1
η λιακάδα | sunshine | 2
η βροχή | rain | 1
το χιόνι | snow | 1
ο αέρας | wind; air | 1
το σύννεφο | cloud | 1
η ομίχλη | fog; mist | 2
η καταιγίδα | storm | 2
ο κεραυνός | lightning; thunderbolt | 3
η βροντή | thunder | 3
η θερμοκρασία | temperature | 2
η ζέστη | heat | 1
το κρύο | cold (weather) | 1
η υγρασία | humidity; damp | 3
το ουράνιο τόξο | rainbow | 3
ο σεισμός | earthquake | 3
ο καύσωνας | heatwave | 3
η πρόγνωση του καιρού | weather forecast | 3 | πρόγνωση καιρού
βρέχει | it rains; it is raining | 1
χιονίζει | it snows; it is snowing | 2
φυσάει | it is windy | 2
κάνει ζέστη | it is hot | 1
κάνει κρύο | it is cold | 1
κάνει καλό καιρό | the weather is nice | 2
ζεστός | hot; warm | 1 | ζεστή; ζεστό
κρύος | cold | 1 | κρύα; κρύο
ηλιόλουστος | sunny | 2 | ηλιόλουστη; ηλιόλουστο
συννεφιασμένος | cloudy | 2 | συννεφιασμένη; συννεφιασμένο
υγρός | damp; humid; liquid | 3 | υγρή; υγρό
δροσερός | cool; fresh (air) | 2 | δροσερή; δροσερό
`);

  t('Animals', `
το ζώο | animal | 1
ο σκύλος | dog | 1 | σκυλί
η γάτα | cat | 1
το κατοικίδιο | pet | 2
το άλογο | horse | 1
η αγελάδα | cow | 1
το γουρούνι | pig | 2
το πρόβατο | sheep | 2
η κατσίκα | goat | 2
η κότα | hen | 2
ο κόκορας | rooster; cockerel | 3
η πάπια | duck | 2
το πουλί | bird | 1
το ποντίκι | mouse | 2
το κουνέλι | rabbit | 2
ο γάιδαρος | donkey | 2 | γαϊδούρι
το λιοντάρι | lion | 2
η τίγρη | tiger | 2 | τίγρης
ο ελέφαντας | elephant | 2
η καμηλοπάρδαλη | giraffe | 3
η μαϊμού | monkey | 2
η αρκούδα | bear | 2
ο λύκος | wolf | 2
η αλεπού | fox | 3
το φίδι | snake | 2
το δελφίνι | dolphin | 2
η φάλαινα | whale | 3
ο καρχαρίας | shark | 3
η χελώνα | turtle; tortoise | 2
το έντομο | insect | 3
η μύγα | fly (insect) | 2
το κουνούπι | mosquito | 2
η μέλισσα | bee | 2
η πεταλούδα | butterfly | 2
η αράχνη | spider | 3
το μυρμήγκι | ant | 3
ο γλάρος | seagull | 3
το περιστέρι | pigeon; dove | 3
`);

  t('Shopping', `
τα ψώνια | shopping; groceries | 1
η αγορά | market; purchase | 1
το μαγαζί | shop; store | 1 | κατάστημα
το σούπερ μάρκετ | supermarket | 1
το ζαχαροπλαστείο | cake shop; patisserie | 2
το κρεοπωλείο | butcher's | 3 | χασάπικο
το ψιλικατζίδικο | corner shop | 3
η λαϊκή | street market; farmers' market | 2
το εμπορικό κέντρο | shopping centre; mall | 2
τα λεφτά | money | 1 | χρήματα
το ευρώ | euro | 1
η τιμή | price; honour | 1
τα ρέστα | change (money) | 2
η απόδειξη | receipt; proof | 2
η πιστωτική κάρτα | credit card | 2
τα μετρητά | cash | 2
η έκπτωση | discount | 2
οι εκπτώσεις | the sales | 2
το ταμείο | till; checkout; cash desk | 2
ο ταμίας | cashier | 3
η σακούλα | plastic bag; carrier bag | 2
το καρότσι | trolley; cart; pushchair | 3
η ουρά | queue; line; tail | 2
το κιλό | kilo; kilogram | 1
το γραμμάριο | gram | 3
το λίτρο | litre; liter | 2
το πακέτο | packet; parcel | 2
η κονσέρβα | tin; can | 3
το δώρο | present; gift | 1
η προσφορά | special offer; offer | 2
η ποιότητα | quality | 3
φτηνός | cheap | 1 | φθηνός; φτηνή; φτηνό
ακριβός | expensive; dear | 1 | ακριβή; ακριβό
δωρεάν | free (of charge) | 2 | τζάμπα
αγοράζω | to buy | 1
πουλάω | to sell | 1 | πουλώ
πληρώνω | to pay | 1
κοστίζω | to cost | 2
ψωνίζω | to shop | 2
ξοδεύω | to spend (money) | 2
`);

  t('Feelings', `
το συναίσθημα | feeling; emotion | 2
η αγάπη | love | 1
ο έρωτας | love (romantic); passion | 2
η χαρά | joy | 2
η ευτυχία | happiness | 2
η λύπη | sadness; sorrow | 3
ο φόβος | fear | 2
ο θυμός | anger | 3
η ελπίδα | hope | 2
η έκπληξη | surprise | 2
το άγχος | stress; anxiety | 2
η ντροπή | shame; embarrassment | 3
το χαμόγελο | smile | 2
το δάκρυ | tear (crying) | 3
χαρούμενος | happy; cheerful | 1 | χαρούμενη; χαρούμενο
ευτυχισμένος | happy (in life); fulfilled | 2 | ευτυχισμένη; ευτυχισμένο
ευχαριστημένος | pleased; satisfied | 2 | ευχαριστημένη; ευχαριστημένο
λυπημένος | sad | 1 | λυπημένη; λυπημένο
θυμωμένος | angry | 1 | θυμωμένη; θυμωμένο
κουρασμένος | tired | 1 | κουρασμένη; κουρασμένο
ήρεμος | calm | 2 | ήρεμη; ήρεμο
νευρικός | nervous; edgy | 2 | νευρική; νευρικό
αγχωμένος | stressed; anxious | 2 | αγχωμένη; αγχωμένο
ενθουσιασμένος | excited; thrilled | 2 | ενθουσιασμένη; ενθουσιασμένο
περήφανος | proud | 3 | περήφανη; περήφανο
μόνος | alone; lonely | 1 | μόνη
ερωτευμένος | in love | 2 | ερωτευμένη; ερωτευμένο
αγαπάω | to love | 1 | αγαπώ
μισώ | to hate | 2 | μισάω
φοβάμαι | to be afraid; to fear | 1
χαίρομαι | to be glad; to be happy | 1
λυπάμαι | to be sorry; to feel sad | 1
βαριέμαι | to be bored | 2
ανησυχώ | to worry | 2
ελπίζω | to hope | 2
γελάω | to laugh | 1 | γελώ
κλαίω | to cry | 1
χαμογελάω | to smile | 2 | χαμογελώ
θυμώνω | to get angry | 2
ερωτεύομαι | to fall in love | 3
νιώθω | to feel | 1 | νοιώθω; αισθάνομαι
ζηλεύω | to be jealous; to envy | 3
`);

  t('Technology', `
ο υπολογιστής | computer | 1 | κομπιούτερ
το λάπτοπ | laptop | 1 | φορητός υπολογιστής
το κινητό | mobile phone; cell phone | 1
το τηλέφωνο | telephone; phone | 1
η τηλεόραση | television; TV | 1
το ραδιόφωνο | radio | 1
το ίντερνετ | internet | 1 | διαδίκτυο
η ιστοσελίδα | website; web page | 2
το ιμέιλ | email | 1 | μέιλ; ηλεκτρονικό ταχυδρομείο
το μήνυμα | message | 1
η εφαρμογή | app; application | 2
η οθόνη | screen | 2
το πληκτρολόγιο | keyboard | 2
ο κωδικός | password; code | 2
ο φορτιστής | charger | 2
η μπαταρία | battery | 2
το καλώδιο | cable; wire | 3
ο εκτυπωτής | printer | 3
το αρχείο | file | 2
το βίντεο | video | 1
η κάμερα | video camera; webcam | 2
ο χρήστης | user | 3
η σύνδεση | connection | 3
το πρόγραμμα | programme; program; schedule | 2
η τεχνολογία | technology | 2
τα κοινωνικά δίκτυα | social media | 2
χαλασμένος | broken; out of order | 2 | χαλασμένη; χαλασμένο
τηλεφωνώ | to phone; to call | 1
στέλνω | to send | 1
κατεβάζω | to download; to take down | 2
ανεβάζω | to upload; to put up | 2
ψάχνω | to look for; to search | 1
σβήνω | to switch off; to delete; to erase | 2
`);

  t('Hobbies', `
το χόμπι | hobby | 2
ο ελεύθερος χρόνος | free time | 2
ο αθλητισμός | sport; sports | 2
το ποδόσφαιρο | football; soccer | 1
το μπάσκετ | basketball | 1
το τένις | tennis | 1
το βόλεϊ | volleyball | 2
η κολύμβηση | swimming (sport) | 3 | κολύμπι
το τρέξιμο | running | 2
η γυμναστική | workout; gymnastics; PE | 2
ο χορός | dance; dancing | 1
το τραγούδι | song; singing | 1
η μουσική | music | 1
η ταινία | film; movie | 1
η συναυλία | concert | 2
η τέχνη | art | 2
η ζωγραφική | painting (art) | 2
το παιχνίδι | game; toy | 1
η μπάλα | ball | 1
το ψάρεμα | fishing | 3
η βόλτα | walk; stroll; ride | 1
το πάρτι | party (celebration) | 1
η παρέα | company (of friends); group of friends | 2
η κιθάρα | guitar | 2
το πιάνο | piano | 2
το όργανο | instrument; organ | 3
το περιοδικό | magazine | 2
η εφημερίδα | newspaper | 1
το μυθιστόρημα | novel | 3
η ποίηση | poetry | 3
η έκθεση | exhibition; essay | 3
ο αγώνας | match; race; struggle | 2
η νίκη | victory; win | 3
ο νικητής | winner | 3 | νικήτρια
ο παίκτης | player | 2 | παίκτρια
το σκάκι | chess | 3
τα χαρτιά | cards (game) | 3
κολυμπάω | to swim | 1 | κολυμπώ
χορεύω | to dance | 1
τραγουδάω | to sing | 1 | τραγουδώ
παίζω | to play | 1
ζωγραφίζω | to paint; to draw | 2
τρέχω | to run | 1
περπατάω | to walk | 1 | περπατώ
κερδίζω | to win; to earn | 2
χάνω | to lose; to miss | 1
μαγειρεύω | to cook | 1
ψαρεύω | to fish | 3
`);

  t('Countries', `
η χώρα | country | 1
η Ελλάδα | Greece | 1
η Αθήνα | Athens | 1
η Θεσσαλονίκη | Thessaloniki | 2
η Κύπρος | Cyprus | 2
η Κρήτη | Crete | 2
η Αγγλία | England | 1
η Βρετανία | Britain | 2
η Αμερική | America | 1
η Γαλλία | France | 1
η Γερμανία | Germany | 1
η Ιταλία | Italy | 1
η Ισπανία | Spain | 1
η Τουρκία | Turkey | 2
η Ρωσία | Russia | 2
η Κίνα | China | 2
η Ιαπωνία | Japan | 2 | Γιαπωνία
η Αυστραλία | Australia | 2
ο Καναδάς | Canada | 2
η Ευρώπη | Europe | 1
η Αφρική | Africa | 2
η Ασία | Asia | 2
η Ευρωπαϊκή Ένωση | European Union | 3
ο Έλληνας | Greek person; Greek man | 1 | Ελληνίδα
ελληνικός | Greek (adjective) | 1 | ελληνική; ελληνικό
ο Άγγλος | English person; Englishman | 2 | Αγγλίδα
αγγλικός | English (adjective) | 2 | αγγλική; αγγλικό
η σημαία | flag | 2
η εθνικότητα | nationality | 3
ο πληθυσμός | population | 3
`);

  t('Society', `
η κοινωνία | society | 2
η κυβέρνηση | government | 2
το κράτος | state | 3
η πολιτική | politics; policy | 2
ο πολιτικός | politician | 3
οι εκλογές | elections | 3
η δημοκρατία | democracy; republic | 2
ο πρόεδρος | president; chairman | 2
ο πρωθυπουργός | prime minister | 3
ο νόμος | law | 2
το δικαστήριο | court | 3
η δικαιοσύνη | justice | 3
η ελευθερία | freedom; liberty | 2
η ειρήνη | peace | 2
ο πόλεμος | war | 2
ο στρατός | army | 3
η θρησκεία | religion | 3
ο Θεός | God | 2
ο πολίτης | citizen | 3 | πολίτισσα
το δικαίωμα | right (entitlement) | 3
ο φόρος | tax | 3
η οικονομία | economy; savings | 2
η κρίση | crisis | 2
το πρόβλημα | problem | 1
η λύση | solution | 2
η ιδέα | idea | 1
η γνώμη | opinion | 2
η αλήθεια | truth | 1
το ψέμα | lie (untruth) | 2
το έγκλημα | crime | 3
ο κλέφτης | thief | 3
η βοήθεια | help | 1
οι ειδήσεις | news | 1
η ζωή | life | 1
ο θάνατος | death | 2
η γέννηση | birth | 3
ο πολιτισμός | culture; civilisation | 2
η παράδοση | tradition; delivery | 2
το έθιμο | custom | 3
η σχέση | relationship; relation | 2
η φιλία | friendship | 2
η ασφάλεια | safety; security; insurance | 3
ο κίνδυνος | danger | 2
η φτώχεια | poverty | 3
ο πλούτος | wealth | 3
η ανεργία | unemployment | 3
ο μετανάστης | immigrant; migrant | 3 | μετανάστρια
η διαδήλωση | demonstration; protest | 3
ο τρόπος | way; manner | 1
ο λόγος | reason; speech | 2
`);

  t('Adjectives', `
καλός | good | 1 | καλή; καλό
κακός | bad | 1 | κακή; κακό
μεγάλος | big; large; old (age) | 1 | μεγάλη; μεγάλο
μικρός | small; little; young | 1 | μικρή; μικρό
σγουρός | curly | 2 | σγουρή; σγουρό
ψηλός | tall; high | 1 | ψηλή; ψηλό
κοντός | short (height) | 1 | κοντή; κοντό
μακρύς | long | 1 | μακριά; μακρύ
χοντρός | fat; thick | 2 | χοντρή; χοντρό
αδύνατος | thin; slim; impossible | 2 | αδύνατη; αδύνατο
όμορφος | beautiful; handsome | 1 | όμορφη; όμορφο
ωραίος | nice; lovely; good-looking | 1 | ωραία; ωραίο
άσχημος | ugly; bad (unpleasant) | 1 | άσχημη; άσχημο
νέος | young; new (recent) | 1 | νέα; νέο
καινούργιος | new | 1 | καινούρια; καινούργια; καινούργιο; καινούριος
παλιός | old (things); former | 1 | παλιά; παλιό
γέρος | old (person); old man | 2 | γριά
εύκολος | easy | 1 | εύκολη; εύκολο
δύσκολος | difficult; hard (difficult) | 1 | δύσκολη; δύσκολο
σημαντικός | important | 1 | σημαντική; σημαντικό
ενδιαφέρων | interesting | 1 | ενδιαφέρουσα; ενδιαφέρον
αστείος | funny | 1 | αστεία; αστείο
βαρετός | boring | 2 | βαρετή; βαρετό
συμπαθητικός | nice (person); likeable | 1 | συμπαθητική; συμπαθητικό
ευγενικός | polite; kind | 2 | ευγενική; ευγενικό
αγενής | rude | 3
έξυπνος | clever; smart; intelligent | 1 | έξυπνη; έξυπνο
χαζός | silly; stupid | 2 | χαζή; χαζό
τεμπέλης | lazy | 2 | τεμπέλα
εργατικός | hard-working | 3 | εργατική; εργατικό
ντροπαλός | shy | 3 | ντροπαλή; ντροπαλό
δυνατός | strong; loud; possible | 1 | δυνατή; δυνατό
αδύναμος | weak | 2 | αδύναμη; αδύναμο
πλούσιος | rich | 2 | πλούσια; πλούσιο
φτωχός | poor | 2 | φτωχή; φτωχό
γρήγορος | fast; quick | 1 | γρήγορη; γρήγορο
αργός | slow | 1 | αργή; αργό
καθαρός | clean; clear | 1 | καθαρή; καθαρό
βρόμικος | dirty | 1 | βρόμικη; βρόμικο; βρώμικος
γεμάτος | full | 1 | γεμάτη; γεμάτο
άδειος | empty | 1 | άδεια; άδειο
κλειστός | closed; shut | 1 | κλειστή; κλειστό
ελεύθερος | free (not taken); single | 2 | ελεύθερη; ελεύθερο
απασχολημένος | busy | 2 | απασχολημένη; απασχολημένο
ήσυχος | quiet; peaceful | 2 | ήσυχη; ήσυχο
θορυβώδης | noisy | 3
βαρύς | heavy | 2 | βαριά; βαρύ
ελαφρύς | light (weight) | 2 | ελαφριά; ελαφρύ
σκληρός | hard; tough | 2 | σκληρή; σκληρό
μαλακός | soft | 2 | μαλακή; μαλακό
στεγνός | dry | 2 | στεγνή; στεγνό
βρεγμένος | wet | 2 | βρεγμένη; βρεγμένο
σωστός | correct; right | 1 | σωστή; σωστό
λανθασμένος | wrong (formal); incorrect | 3 | λανθασμένη; λανθασμένο
αληθινός | true; real | 2 | αληθινή; αληθινό
ψεύτικος | fake; false | 3 | ψεύτικη; ψεύτικο
ίδιος | same; own | 1 | ίδια; ίδιο
διαφορετικός | different | 1 | διαφορετική; διαφορετικό
παρόμοιος | similar | 3 | παρόμοια; παρόμοιο
απλός | simple; plain | 2 | απλή; απλό
περίπλοκος | complicated | 3 | περίπλοκη; περίπλοκο
ασφαλής | safe | 2
επικίνδυνος | dangerous | 2 | επικίνδυνη; επικίνδυνο
τέλειος | perfect | 2 | τέλεια; τέλειο
υπέροχος | wonderful; lovely | 2 | υπέροχη; υπέροχο
φοβερός | terrible; awesome | 3 | φοβερή; φοβερό
διάσημος | famous | 2 | διάσημη; διάσημο
κανονικός | normal; regular | 2 | κανονική; κανονικό
περίεργος | strange; curious | 2 | περίεργη; περίεργο
παράξενος | weird; odd | 3 | παράξενη; παράξενο
ιδιαίτερος | special; particular | 2 | ιδιαίτερη; ιδιαίτερο
δημόσιος | public | 3 | δημόσια; δημόσιο
ιδιωτικός | private | 3 | ιδιωτική; ιδιωτικό
μοντέρνος | modern | 2 | μοντέρνα; μοντέρνο
αρχαίος | ancient | 2 | αρχαία; αρχαίο
παραδοσιακός | traditional | 2 | παραδοσιακή; παραδοσιακό
τοπικός | local | 3 | τοπική; τοπικό
διεθνής | international | 3
έτοιμος | ready | 1 | έτοιμη; έτοιμο
σίγουρος | sure; certain | 1 | σίγουρη; σίγουρο
πιθανός | likely; probable | 3 | πιθανή; πιθανό
απαραίτητος | necessary | 3 | απαραίτητη; απαραίτητο
χρήσιμος | useful | 2 | χρήσιμη; χρήσιμο
άχρηστος | useless | 3 | άχρηστη; άχρηστο
ακριβής | exact; accurate | 3
φανταστικός | fantastic; imaginary | 2 | φανταστική; φανταστικό
ευχάριστος | pleasant | 2 | ευχάριστη; ευχάριστο
δυσάρεστος | unpleasant | 3 | δυσάρεστη; δυσάρεστο
τυχερός | lucky | 2 | τυχερή; τυχερό
άτυχος | unlucky | 3 | άτυχη; άτυχο
πεινασμένος | hungry | 2 | πεινασμένη; πεινασμένο
διψασμένος | thirsty | 3 | διψασμένη; διψασμένο
μεθυσμένος | drunk | 3 | μεθυσμένη; μεθυσμένο
ζωντανός | alive; live | 2 | ζωντανή; ζωντανό
νεκρός | dead | 2 | νεκρή; νεκρό
βαθύς | deep | 3 | βαθιά; βαθύ
ρηχός | shallow | 3 | ρηχή; ρηχό
ίσιος | straight | 3 | ίσια; ίσιο
στρογγυλός | round | 3 | στρογγυλή; στρογγυλό
τετράγωνος | square (shape) | 3 | τετράγωνη; τετράγωνο
καλύτερος | better; best | 1 | καλύτερη; καλύτερο
χειρότερος | worse; worst | 2 | χειρότερη; χειρότερο
μεγαλύτερος | bigger; older | 2 | μεγαλύτερη; μεγαλύτερο
μικρότερος | smaller; younger | 2 | μικρότερη; μικρότερο
`);

  t('Verbs', `
είμαι | to be | 1
έχω | to have | 1
υπάρχει | there is; there are | 1
κάνω | to do; to make | 1
πάω | to go | 1 | πηγαίνω
έρχομαι | to come | 1
μπορώ | can; to be able to | 1
θέλω | to want | 1
πρέπει | must; to have to | 1
ξέρω | to know | 1
γνωρίζω | to know (a person); to get to know | 2
λέω | to say; to tell | 1
μιλάω | to speak; to talk | 1 | μιλώ
βλέπω | to see; to watch | 1
κοιτάζω | to look at | 1 | κοιτάω
ακούω | to hear; to listen | 1
δίνω | to give | 1
βάζω | to put | 1
παίρνω | to take; to get | 1
φέρνω | to bring | 1
κρατάω | to hold; to keep | 2 | κρατώ
τρώω | to eat | 1
πίνω | to drink | 1
πλένω | to wash | 1
πλένομαι | to wash (oneself) | 2
καθαρίζω | to clean | 1
κοιμάμαι | to sleep | 1
ξυπνάω | to wake up | 1 | ξυπνώ
σηκώνομαι | to get up; to stand up | 1
κάθομαι | to sit; to sit down | 1
ξαπλώνω | to lie down | 2
μένω | to live (reside); to stay | 1
ζω | to live; to be alive | 1
δουλεύω | to work | 1 | εργάζομαι
ανοίγω | to open; to turn on | 1
κλείνω | to close; to shut; to book | 1
αρχίζω | to begin; to start | 1
ξεκινάω | to set off; to start out | 2 | ξεκινώ
τελειώνω | to finish; to end | 1
σταματάω | to stop | 1 | σταματώ
συνεχίζω | to continue; to go on | 2
περιμένω | to wait; to expect | 1
φτάνω | to arrive; to reach | 1 | φθάνω
φεύγω | to leave; to go away | 1
μπαίνω | to go in; to enter; to get in | 1
βγαίνω | to go out; to come out | 1
γυρίζω | to come back; to turn | 1 | γυρνάω
επιστρέφω | to return; to give back | 2
περνάω | to pass; to spend (time); to cross | 2 | περνώ
βρίσκω | to find | 1
θυμάμαι | to remember | 1
ξεχνάω | to forget | 1 | ξεχνώ
σκέφτομαι | to think | 1
πιστεύω | to believe | 1
νομίζω | to think (that); to suppose | 1
καταλαβαίνω | to understand | 1
ρωτάω | to ask | 1 | ρωτώ
απαντάω | to answer; to reply | 1 | απαντώ
ζητάω | to ask for; to request | 2 | ζητώ
βοηθάω | to help | 1 | βοηθώ
αρέσω | to please; to be liked | 2
προτιμάω | to prefer | 2 | προτιμώ
χρειάζομαι | to need | 1
χρησιμοποιώ | to use | 2
αλλάζω | to change | 2
γίνομαι | to become; to happen | 2
μετράω | to count; to measure | 2 | μετρώ
πετάω | to fly; to throw | 2 | πετώ
πέφτω | to fall | 2
σπάω | to break | 2 | σπάζω
κόβω | to cut | 2
ανάβω | to light; to switch on | 3
χτυπάω | to hit; to knock; to ring | 2 | χτυπώ
σπρώχνω | to push | 3
τραβάω | to pull | 3 | τραβώ
κουβαλάω | to carry | 2 | κουβαλώ
λαμβάνω | to receive (formal) | 3
χαιρετάω | to greet; to say hello | 3 | χαιρετώ
φιλάω | to kiss | 2 | φιλώ
αγκαλιάζω | to hug | 3
συναντάω | to meet | 2 | συναντώ
καλώ | to invite; to call | 3
αφήνω | to leave (something); to let | 2
δείχνω | to show | 2
κρύβω | to hide | 3
κλέβω | to steal | 3
προσπαθώ | to try | 1
αποφασίζω | to decide | 2
διαλέγω | to choose | 2
μοιάζω | to look like; to resemble | 3
φαίνομαι | to seem; to look | 2
αγγίζω | to touch | 3
μυρίζω | to smell | 3
γεννιέμαι | to be born | 2
πεθαίνω | to die | 2
παντρεύομαι | to get married | 2
χωρίζω | to separate; to split up | 3
μετακομίζω | to move (house) | 3
νοικιάζω | to rent | 2
κλειδώνω | to lock | 3
ετοιμάζω | to prepare | 2
ετοιμάζομαι | to get ready | 2
ξυρίζομαι | to shave | 3
χτενίζομαι | to comb one's hair | 3
γυμνάζομαι | to exercise; to work out | 3
κάνω ντους | to have a shower | 2
οργανώνω | to organise; to organize | 3
γιορτάζω | to celebrate | 2
συμφωνώ | to agree | 2
συζητάω | to discuss | 3 | συζητώ
λέγομαι | to be called (named) | 2
ενδιαφέρομαι | to be interested | 3
φτιάχνω | to make; to fix | 1
χαλάω | to break down; to spoil | 3 | χαλώ
βάφω | to paint (a wall); to dye | 3
χτίζω | to build | 3
φυτεύω | to plant | 3
ποτίζω | to water | 3
καπνίζω | to smoke | 2
ακολουθώ | to follow | 2
εμπιστεύομαι | to trust | 3
συγχωρώ | to forgive | 3
ελέγχω | to check; to control | 3
κερνάω | to treat (pay for someone) | 3 | κερνώ
δανείζω | to lend | 3
χρωστάω | to owe | 3 | χρωστώ
κουράζομαι | to get tired | 2
βιάζομαι | to be in a hurry | 2
αργώ | to be late | 2
περιγράφω | to describe | 3
ακυρώνω | to cancel | 3
ψήνω | to bake; to grill | 3
βράζω | to boil | 3
τηγανίζω | to fry | 3
στρίβω | to turn (left or right) | 2
διασχίζω | to cross | 3
σώζω | to save (rescue) | 3
αρρωσταίνω | to get sick | 3
εύχομαι | to wish | 2
ονειρεύομαι | to dream | 3
φωνάζω | to shout; to call out | 2
κρυώνω | to be cold; to feel cold | 2
ζεσταίνομαι | to be hot; to feel hot | 3
γεμίζω | to fill | 3
αδειάζω | to empty | 3
υπογράφω | to sign | 3
συμπληρώνω | to fill in; to complete | 3
πλησιάζω | to approach; to come near | 3
ευχαριστώ | thank you; thanks; to thank | 1
`);

  t('Adverbs', `
πολύ | very; a lot; much | 1
λίγο | a little; a bit | 1
καλά | well | 1
άσχημα | badly | 2
εδώ | here | 1
εκεί | there | 1
κοντά | near; close | 1
μακριά | far; far away | 1
πάνω | up; upstairs; on top | 1
κάτω | down; downstairs; below | 1
μέσα | inside; in | 1
έξω | outside; out | 1
μπροστά | in front; ahead | 2
πίσω | back; behind | 1
δίπλα | next door; beside | 2
παντού | everywhere | 2
πουθενά | nowhere; anywhere | 2
κάπου | somewhere | 2
πάντα | always | 1 | πάντοτε
ποτέ | never; ever | 1
συχνά | often | 1
μερικές φορές | sometimes | 1 | καμιά φορά
σπάνια | rarely; seldom | 2
συνήθως | usually | 1
συνέχεια | all the time; constantly | 2
πάλι | again | 1 | ξανά
μαζί | together | 1
μόνο | only; just | 1
επίσης | also; too | 1
ίσως | maybe; perhaps | 1
μάλλον | probably; rather | 2
σίγουρα | certainly; surely | 2
βέβαια | of course | 1 | βεβαίως; φυσικά
σχεδόν | almost; nearly | 2
αρκετά | quite; fairly | 2
γρήγορα | quickly | 1
σιγά | slowly; quietly | 1
δυνατά | loudly; hard | 2
ακριβώς | exactly | 2
ειδικά | especially | 3
μάλιστα | indeed; certainly (formal yes) | 3
τουλάχιστον | at least | 2
αλλιώς | otherwise; differently | 3
έτσι | like this; so; this way | 1
ναι | yes | 1
όχι | no | 1
δεν | not | 1
μην | don't; not (with a wish or an order) | 2
οπωσδήποτε | definitely; by all means | 3
ευτυχώς | fortunately; luckily | 2
δυστυχώς | unfortunately | 2
στο μεταξύ | meanwhile | 3
πρώτα | firstly; at first | 2
τελικά | in the end; finally | 2
ξαφνικά | suddenly | 2
`);

  t('Prepositions', `
σε | in; at; to | 1 | στο; στη; στην; στον; στα; στις; στους
από | from; by; since | 1
με | with; by (means) | 1
για | for; about | 1
χωρίς | without | 1
μέχρι | until; up to | 1 | ως
προς | towards | 3
πριν | before | 1 | πριν από
μετά από | after | 2
δίπλα σε | next to | 2 | δίπλα στο; δίπλα στη; δίπλα στην
κοντά σε | close to; near to | 2 | κοντά στο; κοντά στη; κοντά στην
μακριά από | far from | 2
πάνω από | above; over; more than | 2
κάτω από | under; below; less than | 2
μπροστά από | in front of | 2
πίσω από | behind | 2
απέναντι από | opposite | 2 | απέναντι
ανάμεσα σε | between; among | 2 | μεταξύ
γύρω από | around | 2
μέσα σε | within; inside (of) | 2 | μέσα στο; μέσα στη; μέσα στην
έξω από | outside (of) | 2
εκτός από | except; apart from | 2
αντί για | instead of | 3
σύμφωνα με | according to | 3
λόγω | because of; due to | 3
εναντίον | against | 3
κατά τη διάρκεια | during | 2
`);

  t('Conjunctions', `
και | and | 1
ή | or | 1
αλλά | but | 1 | μα
επειδή | because | 1
ότι | that (conjunction) | 1 | πως
που | which; who; that (relative) | 1
αν | if | 1 | εάν
όταν | when (conjunction) | 1
ενώ | while; whereas | 2
αφού | since; after | 2
όπως | as; like | 1
σαν | like (similar to) | 2
ούτε | neither; nor; not even | 2
λοιπόν | so; well (then) | 1
δηλαδή | that is; I mean | 2
για να | in order to; so that | 2
όμως | however; though | 2
γι' αυτό | that's why; so (therefore) | 2
παρόλο που | although | 3 | αν και
επομένως | therefore | 3
μόλις | as soon as; just | 2
`);

  t('Question words', `
τι | what | 1
ποιος | who; which | 1 | ποια; ποιο
πώς | how | 1
πού | where | 1
πότε | when | 1
γιατί | why; because | 1
πόσο | how much | 1
πόσοι | how many | 1 | πόσες; πόσα
από πού | where from | 2
για πού | where to | 2
πόση ώρα | how long | 2 | πόσο καιρό
τι ώρα | what time; at what time | 1
τίνος | whose | 3 | ποιανού
τι είδους | what kind of | 3
`);

  t('Pronouns', `
εγώ | I | 1
εσύ | you (informal, one person) | 1
αυτός | he | 1
αυτή | she | 1
αυτό | it; this; that | 1
εμείς | we | 1
εσείς | you (plural or formal) | 1
αυτοί | they | 1 | αυτές; αυτά
εμένα | me | 1
εσένα | you (object) | 2
μου | my; to me | 1
σου | your (informal, one person); to you | 1
του | his; its; to him | 1
της | her (possessive); to her | 1
μας | our; us | 1
σας | your (plural or formal); you (plural or formal, object) | 1
τους | their; them | 1
δικός μου | mine; my own | 2 | δική μου; δικό μου
δικός σου | yours | 2 | δική σου; δικό σου
ο εαυτός | self; oneself | 3
εκείνος | that (over there); that one | 2 | εκείνη; εκείνο
τέτοιος | such; like this | 3 | τέτοια; τέτοιο
ένας | a; an | 1 | μια; μία
κάτι | something | 1
κάποιος | someone; somebody | 1 | κάποια
τίποτα | nothing; anything | 1 | τίποτε
κανείς | nobody; no one | 1 | κανένας; καμία; καμιά
όλα | everything | 1
όλοι | everyone; everybody | 1 | όλες
όλος | whole; all | 2 | όλη; όλο
κάθε | each; every | 1
καθένας | each one | 2 | καθεμία; καθένα
άλλος | other; another; else | 1 | άλλη; άλλο
μερικοί | some; a few | 2 | μερικές; μερικά
πολλοί | many | 1 | πολλές; πολλά
λίγοι | few | 2 | λίγες; λίγα
και οι δύο | both | 3 | και οι δυο
όποιος | whoever | 3 | όποια; όποιο
ό,τι | whatever; anything that | 3
`);

  t('Quantities', `
πολύς | much; a lot of | 1 | πολλή
λίγος | little (amount) | 1 | λίγη
περισσότερο | more | 1 | περισσότερος
πιο | more (before an adjective) | 1
λιγότερο | less; fewer | 1 | λιγότερος
αρκετός | enough; sufficient | 2 | αρκετή; αρκετό
πάρα πολύ | very much; extremely; too much | 2
τόσο | so much; so | 2
καθόλου | not at all; at all | 2
η ποσότητα | quantity; amount | 2
το βάρος | weight | 3
το ύψος | height | 3
το μήκος | length | 3
το μέτρο | metre; meter; measure | 2
το εκατοστό | centimetre; centimeter | 3
το χιλιόμετρο | kilometre; kilometer | 2
το υπόλοιπο | rest (remainder); balance | 3
το κομμάτι | piece; bit | 1
`);

  t('Phrases', `
γεια σου | hello; bye (informal) | 1 | γεια
γεια σας | hello (formal or plural); goodbye | 1
χαίρετε | good day (formal) | 3
καλημέρα | good morning | 1
καλησπέρα | good evening | 1
καληνύχτα | good night | 1
αντίο | goodbye | 2
τα λέμε | see you | 1
καλώς ήρθες | welcome | 2 | καλώς ήρθατε; καλώς όρισες; καλώς ορίσατε
τι κάνεις | how are you | 1 | τι κάνετε; πώς είσαι
ευχαριστώ πολύ | thank you very much | 1
παρακαλώ | please; you're welcome | 1
συγγνώμη | sorry; excuse me | 1 | συγνώμη
με συγχωρείτε | excuse me (formal); pardon me | 2
δεν πειράζει | never mind; it doesn't matter | 2
εντάξει | OK; all right | 1
χάρηκα | nice to meet you | 1 | χάρηκα πολύ
με λένε | my name is | 1
πώς σε λένε | what is your name | 1 | πώς σας λένε
από πού είσαι | where are you from | 1 | από πού είστε
είμαι από | I am from | 1
δεν ξέρω | I don't know | 1
δεν καταλαβαίνω | I don't understand | 1
μιλάτε αγγλικά | do you speak English | 1 | μιλάς αγγλικά
μου αρέσει | I like (it) | 1
θα ήθελα | I would like | 2
πόσο κάνει | how much is it; how much does it cost | 1 | πόσο κοστίζει
τι ώρα είναι | what time is it | 1
πώς λέγεται | what is it called; how do you say | 2
κρίμα | what a pity; shame | 2
ωραία | great; fine; nice (exclamation) | 1
μπράβο | well done; bravo | 1
στην υγειά μας | cheers | 1 | γεια μας
καλή όρεξη | enjoy your meal; bon appetit | 1
καλό ταξίδι | have a good trip | 2
καλή τύχη | good luck | 2
χρόνια πολλά | happy birthday; many happy returns | 1
καλά Χριστούγεννα | merry Christmas | 2
καλή χρονιά | happy New Year | 2
συγχαρητήρια | congratulations | 2
περαστικά | get well soon | 2
έλα | come on; come here | 2 | ελάτε
άντε | go on; hurry up | 3
ορίστε | here you are; pardon | 2
εμπρός | hello (answering the phone) | 3 | ναι
εξαρτάται | it depends | 2
καλό βράδυ | have a good evening | 2
πάμε | let's go | 1
θα δούμε | we'll see | 2
`);

  // A word that looks like its English meaning (το τηλέφωνο tiléfono, το ταξί taxí, η μουσική mousikí) is an easy one,
  // whatever its textbook level: it is guessed at sight once read in Latin letters. Its transliteration, without the article,
  // is compared with its own meaning, so false friends do not count.
  (function () {
    const plain = function (s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\(.*?\)/g, '').replace(/['’-]/g, '').trim(); };
    const same = function (s) {
      return s.replace(/ph/g, 'f').replace(/th/g, 't').replace(/ch/g, 'h').replace(/qu/g, 'k').replace(/ck/g, 'k').replace(/c/g, 'k').replace(/x/g, 'ks')
        .replace(/ou/g, 'u').replace(/[yei]/g, 'i').replace(/b/g, 'v').replace(/w/g, 'v').replace(/z/g, 's').replace(/(.)\1/g, '$1');
    };
    const el = function (s) { return same(plain(translit(s)).replace(/(omai|amai|ao|ia|io|os|as|is|es|ou|o|a|i|e)$/, '')); };
    const en = function (s) { return same(plain(s).replace(/^to /, '').replace(/^(the|a|an) /, '').replace(/(y|e)$/, '')); };
    const ed = function (a, b) {
      let prev = [];
      for (let j = 0; j <= b.length; j++) prev[j] = j;
      for (let i = 1; i <= a.length; i++) {
        const cur = [i];
        for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        prev = cur;
      }
      return prev[b.length];
    };
    const not = { 'ζώνη': 1, 'σκηνή': 1, 'μηχανή': 1, 'μηχανικός': 1, 'κωδικός': 1, 'μεζές': 1, 'καλώ': 1, 'μανταρίνι': 1, 'όργανο': 1, 'έκτος': 1, 'κοιλιά': 1, 'καρκίνος': 1, 'μάλλινος': 1, 'καρότσι': 1, 'χαρτιά': 1, 'γίνομαι': 1, 'χαιρετάω': 1, 'αρκετά': 1,
      'ενενήντα': 1, 'κόκορας': 1, 'καλύτερος': 1, 'εξετάσεις': 1 };   // alike by chance only
    list.forEach(function (w) {
      if (w.diff <= 1 || not[w.de]) return;
      const a = el(w.de);
      if (a.length < 3) return;
      const near = w.en.some(function (m) {
        const b = en(m);
        if (b.indexOf(' ') >= 0 && a.indexOf(' ') < 0) return false;
        return ed(a, b) / Math.max(a.length, b.length) <= 0.46;
      });
      if (near) { w.diff = 1; w.alike = true; }
    });
  })();

  root.WORDS_EL = list;
  if (typeof module !== 'undefined' && module.exports) module.exports = list;
})(typeof self !== 'undefined' ? self : this);
