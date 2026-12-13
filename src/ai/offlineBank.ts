import type { LangCode, VibeId } from '../lib/types';
import { EN_BUSINESS_REACTIONS, EN_BUSINESS_HINTS, EN_BUSINESS_RULES, EN_EASY, EN_INTENTS, EN_RULES, EN_SCENES } from './offlineEnglish';

/** [target-language text, English gloss] */
type Line = [string, string];

export interface Bank {
  openers: Line[];
  vibe: Record<VibeId, Line[]>;
  followUps: Line[];
  stuck: Line[];
  hints: Line[];
  curveball: Line[];
  bold: Line[];
  rules: { re: RegExp; upgrade: (m: RegExpMatchArray) => string; why: string }[];
  /** Scene-specific openers and follow-up questions (keyed by scenario id). */
  scenes?: Record<string, { openers: Line[]; followUps: Line[] }>;
  /** Simpler follow-ups for A1–A2. */
  easy?: Line[];
  /** Small-talk reactions (greetings, thanks, questions…) that replace the vibe reaction. */
  intents?: { re: RegExp; lines: Line[] }[];
  /** Used instead of / in addition to the defaults when the scene is a business one. */
  businessHints?: Line[];
  businessRules?: Bank['rules'];
  businessReactions?: Record<VibeId, Line[]>;
}

export const BANKS: Partial<Record<LangCode, Bank>> = {
  es: {
    openers: [
      ['¡Hola! Bueno, aquí estamos. ¿Cómo quieres empezar?', 'Hi! Well, here we are. How do you want to start?'],
      ['Vaya, por fin llegas. Cuéntame, ¿qué te trae por aquí?', 'Well, you finally made it. Tell me, what brings you here?'],
    ],
    vibe: {
      warm: [['¡Qué bien!', 'How nice!'], ['Me encanta eso.', 'I love that.'], ['Ah, te entiendo perfectamente.', 'Ah, I totally get you.']],
      witty: [['Ah, claro. Obviamente.', 'Ah, sure. Obviously.'], ['Fascinante. De verdad.', 'Fascinating. Really.'], ['Qué original… nadie había dicho eso nunca.', 'How original… nobody has ever said that.']],
      dramatic: [['¡No me lo puedo creer!', "I can't believe it!"], ['¡Dios mío! ¡Qué escándalo!', 'Oh my God! What a scandal!'], ['¿Cómo te atreves? ¡Me encanta!', 'How dare you? I love it!']],
      direct: [['Vale.', 'OK.'], ['Entendido.', 'Understood.'], ['Bien, siguiente.', 'Fine, next.']],
    },
    followUps: [
      ['¿Y por qué piensas eso?', 'And why do you think that?'],
      ['¿Me das un ejemplo?', 'Can you give me an example?'],
      ['¿Y luego qué pasó?', 'And then what happened?'],
      ['¿De verdad? Explícame más.', 'Really? Explain more.'],
      ['¿Y tú qué harías en mi lugar?', 'And what would you do in my place?'],
      ['Interesante. ¿Y cuál es tu plan ahora?', "Interesting. And what's your plan now?"],
    ],
    stuck: [['Tranquilo. Una pregunta fácil: ¿sí o no?', 'Relax. Easy question: yes or no?'], ['Sin prisa. ¿Prefieres esto o aquello?', 'No rush. Do you prefer this or that?']],
    hints: [
      ['Pues, la verdad es que…', 'Well, the truth is that…'],
      ['No estoy de acuerdo, porque…', "I don't agree, because…"],
      ['¿Y tú qué opinas?', 'And what do you think?'],
      ['Déjame pensarlo un momento.', 'Let me think about it for a moment.'],
      ['¡Qué va! Eso no es verdad.', "No way! That's not true."],
      ['¿Me lo puedes repetir, por favor?', 'Can you repeat that, please?'],
    ],
    curveball: [['¡Madre mía! ¿Has visto eso? ¿Qué hacemos ahora?', 'Good heavens! Did you see that? What do we do now?'], ['Bueno… eso no estaba en el plan. ¿Tú qué propones?', "Well… that wasn't in the plan. What do you suggest?"]],
    bold: [],
    rules: [
      { re: /\byo es\b/i, upgrade: () => 'yo soy', why: 'With "yo", the verb "ser" is "soy".' },
      { re: /\bsoy (cansad[oa]|enferm[oa]|content[oa]|nervios[oa])\b/i, upgrade: (m) => `estoy ${m[1]}`, why: 'Temporary states use "estar", not "ser".' },
      { re: /\btengo (\d+) años? viejo\b/i, upgrade: (m) => `tengo ${m[1]} años`, why: 'Age is just "tener … años" — no "viejo".' },
      { re: /\bes muy bueno para mí\b/i, upgrade: () => 'me viene genial', why: 'Natives say "me viene genial" for "it suits me well".' },
    ],
  },
  fr: {
    openers: [
      ['Bonjour ! Bon, on y est. Par où on commence ?', 'Hello! Right, here we are. Where do we start?'],
      ['Ah, te voilà enfin. Alors, qu’est-ce qui t’amène ?', 'Ah, there you are at last. So, what brings you here?'],
    ],
    vibe: {
      warm: [['Oh, c’est chouette !', "Oh, that's lovely!"], ['Je comprends tout à fait.', 'I totally understand.'], ['Super !', 'Great!']],
      witty: [['Ah. Évidemment.', 'Ah. Obviously.'], ['Passionnant. Vraiment.', 'Riveting. Truly.'], ['Quelle surprise… personne ne l’avait vu venir.', 'What a surprise… nobody saw that coming.']],
      dramatic: [['Non ! Je n’y crois pas !', "No! I don't believe it!"], ['Mon Dieu, quel scandale !', 'My God, what a scandal!'], ['Tu me brises le cœur !', "You're breaking my heart!"]],
      direct: [['D’accord.', 'OK.'], ['Compris.', 'Understood.'], ['Bon, ensuite.', 'Right, next.']],
    },
    followUps: [
      ['Et pourquoi tu penses ça ?', 'And why do you think that?'],
      ['Tu peux me donner un exemple ?', 'Can you give me an example?'],
      ['Et après, il s’est passé quoi ?', 'And then what happened?'],
      ['Sérieux ? Raconte-moi plus.', 'Seriously? Tell me more.'],
      ['Et toi, tu ferais quoi à ma place ?', 'And what would you do in my place?'],
    ],
    stuck: [['Pas de stress. Question facile : oui ou non ?', 'No stress. Easy question: yes or no?']],
    hints: [
      ['Bah, en fait…', 'Well, actually…'],
      ['Je ne suis pas d’accord, parce que…', "I don't agree, because…"],
      ['Et toi, t’en penses quoi ?', 'And you, what do you think?'],
      ['Attends, laisse-moi réfléchir.', 'Wait, let me think.'],
      ['Tu plaisantes ?', 'Are you kidding?'],
    ],
    curveball: [['Oh là là ! T’as vu ça ? On fait quoi maintenant ?', 'Oh dear! Did you see that? What do we do now?']],
    bold: [],
    rules: [
      { re: /\bje suis (\d+) ans\b/i, upgrade: (m) => `j'ai ${m[1]} ans`, why: 'French uses "avoir" for age: "j\'ai 30 ans".' },
      { re: /\bje suis d'accord avec ça\b/i, upgrade: () => 'je suis tout à fait d\'accord', why: 'More natural and emphatic.' },
      { re: /\bil fait (\d+) ans\b/i, upgrade: (m) => `il y a ${m[1]} ans`, why: '"Ago" is "il y a" in French.' },
    ],
  },
  en: {
    openers: [
      ["Hey! Nice to meet you. So, how's your day going?", ''],
      ['Oh, hi there! What brings you here today?', ''],
    ],
    vibe: {
      warm: [['Oh, I love that!', ''], ['That sounds lovely.', ''], ['Aw, nice one!', ''], ['That makes total sense.', ''], ['Ooh, interesting!', '']],
      witty: [['Ah, of course. Naturally.', ''], ['Riveting. Truly.', ''], ['Bold choice. I respect it.', ''], ["Well, that's one way to do it.", ''], ['Fascinating. Go on.', '']],
      dramatic: [['Stop. I cannot believe this!', ''], ['Oh my goodness, the drama!', ''], ['You did WHAT?', ''], ['This changes everything!', ''], ['My heart can’t take this!', '']],
      direct: [['Okay.', ''], ['Got it.', ''], ['Right.', ''], ['Fine.', ''], ['Understood.', '']],
    },
    followUps: [
      ['And why do you think that?', ''],
      ['Can you give me an example?', ''],
      ['And then what happened?', ''],
      ['Seriously? Tell me more.', ''],
      ['What would you do in my shoes?', ''],
      ['How did that make you feel?', ''],
    ],
    stuck: [['No pressure! Easy one: yes or no?', ''], ['Take your time. Do you prefer this… or that?', '']],
    hints: [
      ['Well, to be honest…', ''],
      ["I'm not so sure about that, because…", ''],
      ['What about you?', ''],
      ['Hang on, let me think.', ''],
      ['Could you say that again, please?', ''],
      ['That sounds great, but…', ''],
      ["I'd love to, thanks!", ''],
      ['Actually, I was wondering if…', ''],
    ],
    curveball: [['Whoa — did you see that? What do we do now?', ''], ["Okay… that was NOT in the plan. Any ideas?", '']],
    bold: [],
    rules: EN_RULES,
    scenes: EN_SCENES,
    easy: EN_EASY,
    intents: EN_INTENTS,
    businessHints: EN_BUSINESS_HINTS,
    businessRules: EN_BUSINESS_RULES,
    businessReactions: EN_BUSINESS_REACTIONS,
  },
  de: {
    openers: [['Hallo! So, da sind wir. Womit fangen wir an?', 'Hi! So, here we are. What shall we start with?']],
    vibe: {
      warm: [['Oh, wie schön!', 'Oh, how nice!'], ['Das verstehe ich total.', 'I totally get that.']],
      witty: [['Ach. Natürlich.', 'Oh. Of course.'], ['Faszinierend. Wirklich.', 'Fascinating. Really.']],
      dramatic: [['Nein! Das glaube ich nicht!', "No! I don't believe it!"], ['Oh mein Gott, was für ein Skandal!', 'Oh my God, what a scandal!']],
      direct: [['Okay.', 'OK.'], ['Verstanden.', 'Understood.']],
    },
    followUps: [
      ['Und warum denkst du das?', 'And why do you think that?'],
      ['Kannst du ein Beispiel geben?', 'Can you give an example?'],
      ['Und was ist dann passiert?', 'And then what happened?'],
      ['Was würdest du an meiner Stelle tun?', 'What would you do in my place?'],
    ],
    stuck: [['Keine Sorge. Einfache Frage: ja oder nein?', 'No worries. Easy question: yes or no?']],
    hints: [
      ['Also, ehrlich gesagt…', 'Well, honestly…'],
      ['Da bin ich anderer Meinung, weil…', 'I disagree there, because…'],
      ['Und was meinst du?', 'And what do you think?'],
      ['Moment, lass mich kurz nachdenken.', 'Hold on, let me think.'],
    ],
    curveball: [['Wow — hast du das gesehen? Was machen wir jetzt?', 'Wow — did you see that? What do we do now?']],
    bold: [],
    rules: [
      { re: /\bich bin (\d+) jahre\b/i, upgrade: (m) => `ich bin ${m[1]} Jahre alt`, why: 'Age needs "alt" at the end.' },
      { re: /\bich habe kalt\b/i, upgrade: () => 'mir ist kalt', why: 'Feeling cold uses the dative: "mir ist kalt".' },
    ],
  },
  it: {
    openers: [['Ciao! Allora, eccoci qua. Da dove cominciamo?', 'Hi! So, here we are. Where do we begin?']],
    vibe: {
      warm: [['Che bello!', 'How lovely!'], ['Ti capisco benissimo.', 'I understand you completely.']],
      witty: [['Ah. Ovviamente.', 'Ah. Obviously.'], ['Affascinante. Davvero.', 'Fascinating. Really.']],
      dramatic: [['No! Non ci posso credere!', "No! I can't believe it!"], ['Mamma mia, che scandalo!', 'Good grief, what a scandal!']],
      direct: [['Ok.', 'OK.'], ['Capito.', 'Got it.']],
    },
    followUps: [
      ['E perché lo pensi?', 'And why do you think so?'],
      ['Mi fai un esempio?', 'Give me an example?'],
      ['E poi cos’è successo?', 'And then what happened?'],
      ['Tu cosa faresti al posto mio?', 'What would you do in my place?'],
    ],
    stuck: [['Tranquillo. Domanda facile: sì o no?', 'Relax. Easy question: yes or no?']],
    hints: [
      ['Beh, a dire il vero…', 'Well, to tell the truth…'],
      ['Non sono d’accordo, perché…', "I don't agree, because…"],
      ['E tu cosa ne pensi?', 'And what do you think?'],
      ['Aspetta, fammi pensare.', 'Wait, let me think.'],
    ],
    curveball: [['Oddio! Hai visto? E adesso che facciamo?', 'Oh God! Did you see? What do we do now?']],
    bold: [],
    rules: [{ re: /\bsono (\d+) anni\b/i, upgrade: (m) => `ho ${m[1]} anni`, why: 'Italian uses "avere" for age.' }],
  },
  pt: {
    openers: [['Oi! Bom, aqui estamos. Por onde começamos?', 'Hi! Well, here we are. Where do we start?']],
    vibe: {
      warm: [['Que legal!', 'How cool!'], ['Te entendo totalmente.', 'I totally get you.']],
      witty: [['Ah. Claro.', 'Ah. Sure.'], ['Fascinante. Sério.', 'Fascinating. Seriously.']],
      dramatic: [['Não! Não acredito!', "No! I don't believe it!"], ['Meu Deus, que escândalo!', 'My God, what a scandal!']],
      direct: [['Tá.', 'OK.'], ['Entendi.', 'Got it.']],
    },
    followUps: [
      ['E por que você acha isso?', 'And why do you think that?'],
      ['Me dá um exemplo?', 'Give me an example?'],
      ['E aí, o que aconteceu?', 'And then what happened?'],
      ['O que você faria no meu lugar?', 'What would you do in my place?'],
    ],
    stuck: [['Calma. Pergunta fácil: sim ou não?', 'Relax. Easy question: yes or no?']],
    hints: [
      ['Bom, na verdade…', 'Well, actually…'],
      ['Não concordo, porque…', "I don't agree, because…"],
      ['E você, o que acha?', 'And you, what do you think?'],
      ['Peraí, deixa eu pensar.', 'Hang on, let me think.'],
    ],
    curveball: [['Nossa! Você viu isso? E agora, o que a gente faz?', 'Wow! Did you see that? What do we do now?']],
    bold: [],
    rules: [{ re: /\bsou (\d+) anos\b/i, upgrade: (m) => `tenho ${m[1]} anos`, why: 'Portuguese uses "ter" for age.' }],
  },
  ja: {
    openers: [['こんにちは！さて、何から話しましょうか？', 'Hello! So, what shall we talk about first?']],
    vibe: {
      warm: [['いいですね！', 'That’s nice!'], ['よくわかります。', 'I understand well.']],
      witty: [['なるほど。さすがですね。', 'I see. Impressive, as expected.'], ['へえ、面白い。本当に。', 'Huh, interesting. Really.']],
      dramatic: [['えっ！信じられない！', "What! Unbelievable!"], ['なんてこと！', 'Oh my!']],
      direct: [['はい。', 'Yes.'], ['了解。', 'Got it.']],
    },
    followUps: [
      ['どうしてそう思いますか？', 'Why do you think so?'],
      ['例えば？', 'For example?'],
      ['それから、どうなりましたか？', 'And then what happened?'],
    ],
    stuck: [['大丈夫ですよ。はいか、いいえで答えてください。', "It's fine. Answer yes or no."]],
    hints: [
      ['えっと、実は…', 'Um, actually…'],
      ['それはちょっと違うと思います。', "I think that's a little off."],
      ['あなたはどう思いますか？', 'What do you think?'],
    ],
    curveball: [['えっ！今の見ましたか？どうしましょう？', 'What! Did you see that? What should we do?']],
    bold: [],
    rules: [],
  },
};
