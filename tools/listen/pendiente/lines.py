# id, who, text, English, pause after, rate, pitch, loudness
L=[
('a1','L','¿Te acuerdas del desconocido del metro?','Do you remember the stranger from the metro?',.34,'-12%','+4Hz',.92),
('a2','L','El que me devolvió la cartera… con esa sonrisa.','The one who gave me back my wallet… with that smile.',.62,'-15%','+2Hz',.9),
('a3','L','Pues ahora… ¡es mi novio!','Well, now… he’s my boyfriend!',.75,'-10%','+16Hz',1),
('a4','L','Pero acabo de encontrar un pendiente en su guante.','But I’ve just found an earring in his glove.',.55,'-14%','-10Hz',.86),
('a5','L','¡Y no es mío!','And it isn’t mine!',.95,'-8%','+8Hz',1.05),
('b1','L','Últimamente está muy raro.','Lately he’s been very strange.',.45,'-12%','-6Hz',.88),
('b2','L','Mira el móvil, sonríe… ¡y lo esconde!','He looks at his phone, he smiles… and he hides it!',.55,'-13%','+2Hz',.95),
('b3','L','Y por las tardes, desaparece.','And in the afternoons, he disappears.',.75,'-14%','-4Hz',.88),
('b4','L','¿En serio, Diego?','Seriously, Diego?',.85,'-14%','-14Hz',.95),
('b5','L','¿Celosa, yo? ¡Qué va!','Jealous, me? No way!',.62,'-4%','+22Hz',1),
('b6','L','Bueno… un poco.','Well… a little.',1.45,'-18%','-8Hz',.75),
('c1','L','Al día siguiente lo seguí hasta un restaurante.','The next day I followed him to a restaurant.',.8,'-13%','-4Hz',.84),
('c2','L','Enseguida apareció… una desconocida.','Straight away… a strange woman appeared.',.7,'-12%','-8Hz',.88),
('c3','L','¡Y él le cogió la mano!','And he took her hand!',2.45,'-8%','+16Hz',1.05),
('d1','L','Entré. Estaba a punto de llorar.','I went in. I was about to cry.',.6,'-16%','-4Hz',.8),
('d2','L','Pero no lloré.','But I didn’t cry.',.6,'-12%','-14Hz',.92),
('d3','L','Se lo dije todo en voz alta, delante de todos:','I told him everything out loud, in front of everybody:',.35,'-9%','+4Hz',1.02),
('d4','L','¡Mentiroso! ¡Lo sé todo!','Liar! I know everything!',.65,'-4%','+20Hz',1.25),
('d5','L','Y entonces… cogí un vaso de agua.','And then… I picked up a glass of water.',4.15,'-18%','-16Hz',.82),
('t1','T','Perdona… ¿te conozco?','Sorry… do I know you?',1.05,'-14%','-16Hz',.95),
('e0','D','¿Lucía…?','Lucía…?',1.15,'-16%','+0Hz',.9),
('e1','L','Diego estaba… detrás de mí.','Diego was… behind me.',.6,'-18%','+6Hz',.74),
('e2','L','El hombre mojado era su hermano gemelo.','The wet man was his twin brother.',.5,'-12%','+2Hz',.95),
('e3','L','¡Nunca me había hablado de él!','He had never told me about him!',.45,'-6%','+14Hz',1.02),
('e4','L','¿Cómo iba a reconocerlo? ¡Son iguales!','How was I going to recognise him? They’re identical!',.7,'-6%','+12Hz',1.02),
('e5','L','¡Qué vergüenza! Quería desaparecer.','How embarrassing! I wanted to disappear.',.9,'-13%','+2Hz',.85),
('f1','L','Diego me miraba, asombrado.','Diego was looking at me, amazed.',.5,'-14%','-2Hz',.84),
('f2','L','Y en la mano tenía… una cajita.','And in his hand he had… a little box.',.7,'-17%','+2Hz',.8),
('f3','D','Quería sorprenderte. Estaba a punto de pedirte…','I wanted to surprise you. I was about to ask you…',.5,'-13%','+0Hz',.92),
('f4','D','¿Quieres casarte conmigo?','Will you marry me?',1.35,'-14%','+4Hz',.92),
('g1','L','¡Sí! ¡Claro que sí!','Yes! Of course, yes!',.6,'-6%','+26Hz',1.08),
('g2','L','¡Ay, menos mal!','Oh, thank goodness!',1.9,'-10%','+14Hz',.98),
('g3','L','Un momento…','Wait a moment…',.85,'-18%','-12Hz',.8),
('g4','L','¿Y de quién es el pendiente?','So whose is the earring?',2.3,'-17%','-16Hz',.78)]
WORDS=[('desconocido','el desconocido'),('cartera','la cartera'),('sonrisa','la sonrisa'),('pendiente','el pendiente'),('guante','el guante'),('desaparecer','desaparecer'),('celosa','celosa'),('aparecer','aparecer'),('agua','un vaso de agua'),('gemelo','el gemelo'),('asombrado','asombrado'),('sorprender','sorprender')]
# line, word number, picture
PICS=[('a1','desconocido','desconocido'),('a1','metro','metro'),('a2','cartera','cartera'),('a2','sonrisa','sonrisa'),('a3','novio','novio'),('a4','pendiente','pendiente'),('a4','guante','guante'),('b1','raro','raro'),('b2','móvil','movil'),('b2','esconde','esconder'),('b3','tardes','tarde'),('b3','desaparece','desaparecer'),('b4','serio','serio'),('b5','Celosa','celosa'),('b6','poco','poco'),('c1','día','siguiente'),('c1','seguí','seguir'),('c1','restaurante','restaurante'),('c2','apareció','aparecer'),('c2','desconocida','desconocido'),('c3','mano','mano'),('d1','Entré','entrar'),('d1','llorar','llorar'),('d3','voz','voz'),('d3','delante','todos'),('d4','Mentiroso','mentiroso'),('d4','sé','saber'),('d5','vaso','agua'),('t1','conozco','conocer'),('e1','detrás','detras'),('e2','mojado','mojado'),('e2','gemelo','gemelo'),('e3','Nunca','nunca'),('e3','hablado','hablar'),('e4','reconocerlo','reconocer'),('e4','iguales','iguales'),('e5','vergüenza','verguenza'),('e5','desaparecer','desaparecer'),('f1','asombrado','asombrado'),('f2','cajita','cajita'),('f3','sorprenderte','sorprender'),('f3','pedirte','pedir'),('f4','casarte','casarse'),('g1','Claro','claro'),('g2','menos','menosmal'),('g3','momento','momento'),('g4','pendiente','pendiente')]

# the new words that get their own moment (beat.py): line, its first and last word. A 1 behind them: the lighter one. (the owner: every
# word that pops up needs its focus, as in the German story; so here each picture's word has one of the two, and one picture at a time)
HOLD=[('a1',3,3),('a1',5,5,1),('a2',4,5),('a2',8,8,1),('a3',3,4),('a4',4,5),('a4',8,8,1),('b1',3,3),('b2',1,2,1),('b2',5,6),('b3',1,3,1),('b3',4,4),('b4',0,1,1),('b5',0,0,1),('b6',1,2,1),
('c1',0,2,1),('c1',3,4,1),('c1',7,7,1),('c2',1,1),('c2',2,3,1),('c3',4,5,1),('d1',0,0,1),('d1',5,5),('d3',4,6),('d3',7,9,1),('d4',0,0,1),('d4',1,3,1),('d5',3,6,1),('t1',1,2,1),('e1',2,4,1),
('e2',2,2,1),('e2',6,6),('e3',0,0,1),('e3',2,3,1),('e4',3,3),('e4',5,5,1),('e5',0,1),('e5',3,3,1),('f1',3,3),('f2',5,6),('f3',1,1),('f3',6,6,1),('f4',1,1,1),('g1',1,3,1),('g2',1,2),('g3',0,1,1),('g4',5,5,1)]
SAY={'c1':'Al día siguiente, lo seguí hasta un restaurante.','e3':'¡Nunca… me había hablado de él!','a1':'¿Te acuerdas del desconocido… del metro?','a4':'Pero acabo de encontrar un pendiente, en su guante.'}   # said with a stop there
