// KeyWord, Spanish course (Spain): the vocabulary, A1 up to B2, for an English speaker (the B1 and B2 words in b() blocks at the end).
// One line per word:  Spanish | English meanings (";" between them, the main one first) | difficulty 1-3 | other accepted answers (";" between them)
// A noun is written with its definite article (el coche, la casa, el agua, las gafas); everything else has none.
// The other accepted answers are Latin American words (carro for el coche) and the feminine of a person (profesora).
// Each word becomes { id, de, art, en, lvl, topic, diff, deAlt }: art is the article, de is the word typed after it.
// Check the list with: node es-check.js
(function (root) {
  const list = [], ids = {};
  function parts(s) { return s ? s.split(';').map(function (x) { return x.trim(); }).filter(Boolean) : []; }
  // the B1 and B2 words: a block of a topic written at its level (tools/es-levels-make.js keeps it)
  function b(cefr, topic, text) { const n = list.length; t(topic, text); for (let i = n; i < list.length; i++) list[i].cefr = cefr; }
  function t(topic, text) {
    text.trim().split('\n').forEach(function (line) {
      const p = line.split('|').map(function (s) { return s.trim(); });
      const m = /^(el|la|los|las) (.+)$/.exec(p[0]);
      const de = m ? m[2] : p[0], en = parts(p[1]);
      const w = { id: de, de: de, art: m ? m[1] : '', en: en, lvl: 'A2', topic: topic, diff: +p[2], deAlt: parts(p[3]) };
      if (p.length < 3 || p.length > 4) w.fields = p.length;   // a wrong number of fields: es-check.js reports it
      if (ids[w.id]) w.id = de + '~' + en[0];   // two words written alike (la mañana, mañana)
      ids[w.id] = true;
      list.push(w);
    });
  }

  t('Numbers', `
cero | zero | 1
uno | one | 1
dos | two | 1
tres | three | 1
cuatro | four | 1
cinco | five | 1
seis | six | 1
siete | seven | 1
ocho | eight | 1
nueve | nine | 1
diez | ten | 1
once | eleven | 1
doce | twelve | 1
trece | thirteen | 2
catorce | fourteen | 2
quince | fifteen | 2
dieciséis | sixteen | 2
diecisiete | seventeen | 2
dieciocho | eighteen | 2
diecinueve | nineteen | 2
veinte | twenty | 1
veintiuno | twenty-one | 2
treinta | thirty | 2
cuarenta | forty | 2
cincuenta | fifty | 2
sesenta | sixty | 2
setenta | seventy | 2
ochenta | eighty | 2
noventa | ninety | 2
cien | hundred | 1 | ciento
doscientos | two hundred | 3
mil | thousand | 1
el millón | million | 3
primero | first | 1 | primer
segundo | second (order) | 1
tercero | third | 2 | tercer
cuarto | fourth; quarter | 2
quinto | fifth | 2
sexto | sixth | 3
último | last | 2
el número | number | 1
la mitad | half | 2
el par | pair | 2
por ciento | percent | 2
la vez | time (occasion) | 2
una vez | once | 2
dos veces | twice | 2
`);

  t('Time', `
el lunes | Monday | 1
el martes | Tuesday | 1
el miércoles | Wednesday | 1
el jueves | Thursday | 1
el viernes | Friday | 1
el sábado | Saturday | 1
el domingo | Sunday | 1
enero | January | 1
febrero | February | 1
marzo | March | 1
abril | April | 1
mayo | May | 1
junio | June | 1
julio | July | 1
agosto | August | 1
septiembre | September | 1 | setiembre
octubre | October | 1
noviembre | November | 1
diciembre | December | 1
la primavera | spring | 2
el verano | summer | 1
el otoño | autumn; fall | 2
el invierno | winter | 1
la estación | season; station | 2
el día | day | 1
la semana | week | 1
el mes | month | 1
el año | year | 1
la hora | hour; time (clock) | 1
el minuto | minute | 1
el segundo | second (time) | 2
el momento | moment | 1
el siglo | century | 3
la fecha | date (calendar) | 2
el fin de semana | weekend | 1 | finde
la mañana | morning | 1
la tarde | afternoon; evening | 1
la noche | night | 1
el mediodía | noon; midday | 3
la medianoche | midnight | 3
hoy | today | 1
mañana | tomorrow | 1
ayer | yesterday | 1
anoche | last night | 3
esta noche | tonight | 2
ahora | now | 1
el reloj | clock; watch | 1
el calendario | calendar | 2
el cumpleaños | birthday | 1
el pasado | past | 3
el futuro | future | 3
el principio | beginning | 3 | comienzo
el final | end | 2 | fin
el horario | timetable; schedule | 2
la Navidad | Christmas | 2
la Semana Santa | Easter; Holy Week | 3
en punto | o'clock; on the dot | 2
y media | half past | 2
y cuarto | quarter past | 2
menos cuarto | quarter to | 2
`);

  t('Family', `
la familia | family | 1
el padre | father | 1
la madre | mother | 1
los padres | parents | 1
el papá | dad | 1
la mamá | mum; mom | 1
el hijo | son | 1
la hija | daughter | 1
los hijos | children (sons and daughters) | 2
el hermano | brother | 1
la hermana | sister | 1
el abuelo | grandfather | 1
la abuela | grandmother | 1
los abuelos | grandparents | 2
el nieto | grandson | 2
la nieta | granddaughter | 2
el tío | uncle | 1
la tía | aunt | 1
el primo | cousin | 1 | prima
el sobrino | nephew | 3
la sobrina | niece | 3
el marido | husband | 1 | esposo
la esposa | wife | 2
el novio | boyfriend; groom | 1
la novia | girlfriend; bride | 1
la pareja | partner; couple | 3
el suegro | father-in-law | 3
la suegra | mother-in-law | 3
el cuñado | brother-in-law | 3
la cuñada | sister-in-law | 3
el pariente | relative | 3 | familiar
el bebé | baby | 1
la boda | wedding | 3
casado | married | 2
soltero | single (unmarried) | 3
divorciado | divorced | 3
`);

  t('People', `
la persona | person | 1
la gente | people | 1
el hombre | man | 1
la mujer | woman; wife | 1
el niño | child; boy | 1
la niña | girl (child) | 1
el chico | boy; guy | 1
la chica | girl (young woman) | 1
el amigo | friend | 1 | amiga
el señor | gentleman; Mr; sir | 1
la señora | lady; Mrs; madam | 1
el vecino | neighbour | 2 | vecina
el compañero | classmate; colleague; companion | 2 | compañera
el adulto | adult | 3 | adulta
el nombre | name | 1
el apellido | surname | 2
la edad | age | 2
el grupo | group | 2
la vida | life | 1
la muerte | death | 3
`);

  t('Body', `
el cuerpo | body | 1
la cabeza | head | 1
la cara | face | 1
el ojo | eye | 1
la nariz | nose | 1
la boca | mouth | 1
la oreja | ear | 1
el diente | tooth | 2
la lengua | tongue; language | 2
el labio | lip | 3
el pelo | hair | 1 | cabello
el cuello | neck | 2
el hombro | shoulder | 3
la espalda | back (body) | 2
el pecho | chest; breast | 3
el brazo | arm | 1
la mano | hand | 1
el dedo | finger | 2
la uña | nail (finger) | 3
el codo | elbow | 3
la muñeca | wrist; doll | 3
la pierna | leg | 1
la rodilla | knee | 2
el pie | foot | 1
el tobillo | ankle | 3
el estómago | stomach | 2
la barriga | belly; tummy | 2 | tripa
el corazón | heart | 2
la sangre | blood | 3
el hueso | bone | 3
la piel | skin | 3
el músculo | muscle | 3
el cerebro | brain | 3
la garganta | throat | 3
la barba | beard | 3
la voz | voice | 2
la frente | forehead | 3
la mejilla | cheek | 3
`);

  t('Health', `
la salud | health | 1
el médico | doctor | 1 | médica; doctor; doctora
el enfermero | nurse | 2 | enfermera
el hospital | hospital | 1
la farmacia | pharmacy; chemist's | 2
el dentista | dentist | 2
enfermo | ill; sick | 1
sano | healthy | 3
el dolor | pain; ache | 2
doler | to hurt; to ache | 2
la fiebre | fever; temperature | 2
la tos | cough | 2
el resfriado | cold (illness) | 2 | catarro; resfrío
la gripe | flu | 2
la enfermedad | illness; disease | 3
la herida | wound; injury | 3
el medicamento | medicine; medication | 2 | medicina
la pastilla | pill; tablet | 3
la receta | prescription; recipe | 3
la cita | appointment; date (romantic) | 3
la ambulancia | ambulance | 3
el accidente | accident | 2
la alergia | allergy | 3
el dolor de cabeza | headache | 2
mareado | dizzy; seasick | 3
embarazada | pregnant | 3
la tirita | plaster (sticking); band-aid | 3 | curita
la crema | cream (for skin) | 2
la operación | operation | 3
la vacuna | vaccine | 3
el seguro | insurance | 3
curar | to cure; to heal | 3
toser | to cough | 3
mejorar | to improve; to get better | 3
respirar | to breathe | 3
sentirse | to feel (well, ill) | 3
cuidar | to look after; to take care of | 3
descansar | to rest | 2
el estrés | stress | 3
grave | serious (illness, problem) | 3
`);

  t('Food', `
la comida | food; meal; lunch | 1
el pan | bread | 1
el arroz | rice | 1
la pasta | pasta | 1
la carne | meat | 1
el pescado | fish (food) | 1
el pollo | chicken | 1
el huevo | egg | 1
el queso | cheese | 1
la fruta | fruit | 1
la verdura | vegetables | 1
la manzana | apple | 1
la naranja | orange (fruit) | 1
el plátano | banana | 1 | banana
la fresa | strawberry | 2 | frutilla
la uva | grape | 2
el limón | lemon | 2
la pera | pear | 2
el melocotón | peach | 2 | durazno
la sandía | watermelon | 2
la piña | pineapple | 3 | ananá
la cereza | cherry | 3
el tomate | tomato | 1
la patata | potato | 1 | papa
la cebolla | onion | 2
el ajo | garlic | 2
la zanahoria | carrot | 2
la lechuga | lettuce | 2
el pepino | cucumber | 3
el pimiento | pepper (vegetable) | 3
la pimienta | pepper (spice) | 3
las judías | beans | 3 | alubias; frijoles
los guisantes | peas | 3 | arvejas; chícharos
las lentejas | lentils | 3
los garbanzos | chickpeas | 3
el champiñón | mushroom | 3 | seta
el maíz | corn; maize | 3
el calabacín | courgette; zucchini | 3
la berenjena | aubergine; eggplant | 3
la aceituna | olive | 3 | oliva
el aceite | oil | 2
la sal | salt | 1
el azúcar | sugar | 1
la mantequilla | butter | 2 | manteca
la mermelada | jam | 3
la miel | honey | 3
la harina | flour | 3
el jamón | ham | 2
la salchicha | sausage | 2
el cerdo | pork; pig | 2
la ternera | beef; veal | 3
el cordero | lamb | 3
el filete | steak; fillet | 3
la hamburguesa | hamburger; burger | 2
el marisco | seafood; shellfish | 3
la gamba | prawn; shrimp | 3 | camarón
el atún | tuna | 3
la sopa | soup | 2
la ensalada | salad | 2
el bocadillo | sandwich (in a baguette) | 2 | bocata; sándwich
la tortilla | omelette (Spanish) | 2
la paella | paella | 2
las tapas | tapas; bar snacks | 2
la pizza | pizza | 1
las patatas fritas | chips; crisps; fries | 2 | papas fritas
el yogur | yoghurt; yogurt | 2
el helado | ice cream | 1
el chocolate | chocolate | 1
la tarta | cake | 1 | torta
la galleta | biscuit; cookie | 2
el caramelo | sweet (candy) | 3
el postre | dessert | 2
la nata | cream (dairy) | 3
la salsa | sauce | 3
la nuez | walnut; nut | 3
los cereales | cereal | 2
la tostada | toast (slice) | 2
los churros | churros (fried dough sticks) | 3
el trozo | piece | 3 | pedazo
el sabor | flavour; taste | 3
el ingrediente | ingredient | 3
el hambre | hunger | 1
la sed | thirst | 1
dulce | sweet | 2
salado | salty; savoury | 2
amargo | bitter | 3
picante | spicy; hot (spicy) | 3
crudo | raw | 3
frito | fried | 2
vegetariano | vegetarian | 2
`);

  t('Drinks', `
la bebida | drink | 1
el agua | water | 1
la leche | milk | 1
el café | coffee | 1
el té | tea | 1
el zumo | juice | 1 | jugo
el vino | wine | 1
la cerveza | beer | 1
el refresco | soft drink | 3
el agua con gas | sparkling water | 2
el café con leche | white coffee; latte | 2
el vino tinto | red wine | 2
el vino blanco | white wine | 2
el alcohol | alcohol | 3
la botella | bottle | 2
la lata | can; tin | 3
`);

  t('Eating', `
el desayuno | breakfast | 1
el almuerzo | lunch (in Spain also a mid-morning snack) | 2
la cena | dinner; supper | 1
el restaurante | restaurant | 1
el bar | bar; pub | 1
la cafetería | coffee shop; cafe | 1
el camarero | waiter | 1 | camarera; mesero; mesera
el cocinero | cook; chef | 3 | cocinera
la carta | menu; letter (mail) | 1
el menú | set menu | 2
el plato | plate; dish | 1
el vaso | glass (for drinking) | 1
la taza | cup; mug | 1
la copa | wine glass; cup (trophy) | 3
el tenedor | fork | 1
el cuchillo | knife | 1
la cuchara | spoon | 1
la servilleta | napkin | 3
la sartén | frying pan | 3
el horno | oven | 3
el microondas | microwave | 3
la nevera | fridge | 2 | frigorífico; refrigerador; heladera
la cuenta | bill; account | 1
la propina | tip (money) | 3
la reserva | reservation; booking | 3
`);

  t('Home', `
la casa | house; home | 1
el piso | flat (home); floor (storey) | 1 | apartamento; departamento
el edificio | building | 2
la habitación | room | 1 | cuarto
el dormitorio | bedroom | 2
la cocina | kitchen; cooker | 1
el salón | living room | 2 | sala; sala de estar
el comedor | dining room | 2
el baño | bathroom | 1 | cuarto de baño
el aseo | toilet (room) | 2 | servicio
el pasillo | corridor; hallway | 2
la entrada | entrance; ticket (show) | 1
la puerta | door | 1
la ventana | window | 1
la pared | wall (of a room or building) | 2
el techo | ceiling | 3
el tejado | roof | 3
el suelo | floor; ground | 2
la escalera | stairs; ladder | 2
el ascensor | lift; elevator | 2 | elevador
el balcón | balcony | 2
la terraza | terrace | 2
el jardín | garden | 2
el garaje | garage | 2
el sótano | basement; cellar | 3
el patio | courtyard; playground | 3
la llave | key | 2
el timbre | doorbell | 3
la planta | plant; storey | 3
el alquiler | rent | 3
alquilar | to rent; to hire | 3
mudarse | to move house | 3
la dirección | address; direction | 2
la calefacción | heating | 3
el aire acondicionado | air conditioning | 3
la luz | light; electricity | 2
el grifo | tap; faucet | 3
el dueño | owner; landlord | 3 | dueña; propietario
la basura | rubbish; trash | 2
`);

  t('Furniture', `
el mueble | piece of furniture | 3
la mesa | table | 1
la silla | chair | 1
la cama | bed | 1
el sofá | sofa | 1
el sillón | armchair | 2
el armario | wardrobe; cupboard | 2
la estantería | shelves; bookcase | 2
el cajón | drawer | 3
el escritorio | desk | 2
la lámpara | lamp | 2
el espejo | mirror | 2
la alfombra | rug; carpet | 3
la cortina | curtain | 3
el cuadro | painting; picture | 2
la almohada | pillow | 3
la manta | blanket | 3 | cobija
la sábana | sheet (bed) | 3
la ducha | shower | 2
la bañera | bathtub | 3
el lavabo | washbasin; sink (bathroom) | 3
el váter | toilet (bowl) | 3 | inodoro
la toalla | towel | 2
el jabón | soap | 2
el champú | shampoo | 2
el cepillo de dientes | toothbrush | 2
la pasta de dientes | toothpaste | 3
el peine | comb | 3
el cepillo | brush | 3
la lavadora | washing machine | 2
la plancha | iron (for clothes) | 3
la aspiradora | vacuum cleaner | 3
la bombilla | light bulb | 3
el enchufe | plug; socket | 3
la televisión | television; TV | 1 | tele; televisor
la radio | radio | 1
la caja | box; till | 2
la bolsa | bag | 2
la cosa | thing | 1
las tijeras | scissors | 3
el despertador | alarm clock | 3
la herramienta | tool | 3
`);

  t('Clothes', `
la ropa | clothes | 1
la camisa | shirt | 1
la camiseta | T-shirt | 1
los pantalones | trousers; pants | 1 | pantalón
los vaqueros | jeans | 2 | tejanos; jeans
los pantalones cortos | shorts | 2
la falda | skirt | 1
el vestido | dress | 1
el jersey | jumper; sweater | 2 | suéter
la chaqueta | jacket | 1
el abrigo | coat | 2
el traje | suit | 3
la corbata | tie | 3
los zapatos | shoes | 1 | zapato
las zapatillas | trainers; slippers | 2 | tenis
las botas | boots | 2
las sandalias | sandals | 3
los calcetines | socks | 2
la ropa interior | underwear | 3
el pijama | pyjamas | 2
el bañador | swimsuit | 3 | traje de baño
el sombrero | hat | 2
la gorra | cap | 2
la bufanda | scarf | 2
los guantes | gloves | 2
el cinturón | belt | 3
el bolso | handbag | 2
la mochila | backpack; rucksack | 2
las gafas | glasses | 1 | lentes; anteojos
las gafas de sol | sunglasses | 2
el bolsillo | pocket | 3
el botón | button | 3
la cremallera | zip; zipper | 3 | cierre
la talla | size (clothes) | 3
la moda | fashion | 3
el anillo | ring | 3
el collar | necklace | 3
los pendientes | earrings | 3 | aretes
la pulsera | bracelet | 3
el algodón | cotton | 3
la lana | wool | 3
el cuero | leather | 3
ponerse | to put on (clothes) | 2
quitarse | to take off (clothes) | 3
vestirse | to get dressed | 2
`);

  t('Colours', `
el color | colour | 1
rojo | red | 1
azul | blue | 1
verde | green | 1
amarillo | yellow | 1
negro | black | 1
blanco | white | 1
gris | grey | 2
marrón | brown | 2 | café
naranja | orange (colour) | 2 | anaranjado
rosa | pink | 2 | rosado
morado | purple | 3 | violeta; lila
claro | light (colour); clear | 2
oscuro | dark | 2
rubio | blond; fair-haired | 2
moreno | dark-haired; tanned | 2
`);

  t('City', `
la ciudad | city; town | 1
el pueblo | village; small town | 1
el barrio | neighbourhood; district | 2
el centro | centre | 1
la calle | street | 1
la avenida | avenue | 3
la plaza | square (in a town) | 1
la esquina | corner (street) | 2
el semáforo | traffic light | 2
la acera | pavement; sidewalk | 3
el paso de cebra | zebra crossing | 3
el cruce | crossroads; junction | 3
la rotonda | roundabout | 3
el puente | bridge | 2
el parque | park | 1
el mercado | market | 1
el supermercado | supermarket | 1
la tienda | shop; store | 1
el centro comercial | shopping centre; mall | 2
el banco | bank; bench | 1
la oficina de correos | post office | 2 | correos
la iglesia | church | 2
la catedral | cathedral | 3
el museo | museum | 2
el cine | cinema | 1
el teatro | theatre | 2
la biblioteca | library | 2
la librería | bookshop | 2
el ayuntamiento | town hall | 3
la comisaría | police station | 3
la policía | police | 2
el policía | police officer | 2
el aparcamiento | car park; parking | 3 | parking; estacionamiento
la gasolinera | petrol station; gas station | 3
la fuente | fountain; source | 3
el monumento | monument | 3
el castillo | castle | 3
la torre | tower | 3
el estadio | stadium | 2
la piscina | swimming pool | 2 | alberca; pileta
el gimnasio | gym | 2
la peluquería | hairdresser's | 2
la panadería | bakery | 2
la carnicería | butcher's | 3
la frutería | greengrocer's; fruit shop | 3
la zona | area; zone | 3
el lugar | place | 2
el sitio | spot; site | 3
las afueras | outskirts | 3
el cartel | poster; sign (notice) | 3
la señal | signal; road sign | 3
la discoteca | nightclub; disco | 3
`);

  t('Transport', `
el transporte | transport | 3
el coche | car | 1 | carro; auto
el autobús | bus | 1 | bus
el tren | train | 1
el metro | underground; metro; metre | 1
el avión | plane | 1
el barco | ship; boat | 2
la bicicleta | bicycle; bike | 1 | bici
la moto | motorbike | 2 | motocicleta
el taxi | taxi | 1
el tranvía | tram | 3
el camión | lorry; truck | 2
la estación de tren | train station | 1
la parada | stop (bus) | 2
el aeropuerto | airport | 1
el puerto | port; harbour | 3
el andén | platform (train) | 3
el billete | ticket (transport); banknote | 1 | boleto
de ida y vuelta | return (ticket); round trip | 3
el conductor | driver | 3 | conductora
el pasajero | passenger | 3 | pasajera
el peatón | pedestrian | 3
el asiento | seat | 3
la rueda | wheel | 3
el motor | engine | 3
la gasolina | petrol; gas | 2
el tráfico | traffic | 3
el atasco | traffic jam | 3
la autopista | motorway | 3
la carretera | road | 2
el camino | way; path | 2
el carné de conducir | driving licence | 3 | carnet de conducir; permiso de conducir
la multa | fine (penalty) | 3
el retraso | delay | 3
la salida | exit; departure | 2
la llegada | arrival | 2
el vuelo | flight | 2
conducir | to drive | 2 | manejar
aparcar | to park | 2 | estacionar
el casco | helmet | 3
la velocidad | speed | 3
a pie | on foot | 2
`);

  t('Travel', `
el viaje | trip; journey | 1
las vacaciones | holidays; vacation | 1
el turista | tourist | 2
el hotel | hotel | 1
el alojamiento | accommodation | 3
la maleta | suitcase | 2 | valija
el equipaje | luggage | 2
el pasaporte | passport | 2
el carné de identidad | identity card | 3 | carnet de identidad
la aduana | customs | 3
el mapa | map | 2
la guía | guidebook; guide | 3
la excursión | excursion; day trip | 3
la playa | beach | 1
la costa | coast | 3
la isla | island | 2
la recepción | reception | 3
el recuerdo | souvenir; memory | 3
la postal | postcard | 3
la foto | photo | 1 | fotografía
la cámara | camera | 2
la tienda de campaña | tent | 3 | carpa
el destino | destination; fate | 3
la oficina de turismo | tourist office | 3
el folleto | brochure; leaflet | 3
viajar | to travel | 1
visitar | to visit | 1
reservar | to book; to reserve | 2
quedarse | to stay | 2
perderse | to get lost | 3
el norte | north | 2
el sur | south | 2
el este | east | 3
el oeste | west | 3
la derecha | right (side) | 1
la izquierda | left (side) | 1
recto | straight (ahead) | 2 | todo recto; derecho
el paisaje | landscape; scenery | 3
la vista | view; sight | 3
el kilómetro | kilometre | 2
la crema solar | sun cream; sunscreen | 3 | protector solar
`);

  t('School', `
el colegio | school | 1 | escuela
el instituto | secondary school; high school | 2
la universidad | university | 1
la clase | class; lesson | 1
el aula | classroom | 2
el profesor | teacher | 1 | profesora; profe
el maestro | primary school teacher | 2 | maestra
el estudiante | student | 1
el alumno | pupil | 2 | alumna
el director | headteacher; director; manager | 3 | directora
el libro | book | 1
el cuaderno | notebook; exercise book | 1
el bolígrafo | pen | 1 | boli; lapicera
el lápiz | pencil | 1
la goma | rubber; eraser | 2 | goma de borrar; borrador
la regla | ruler; rule | 2
el papel | paper | 1
la hoja | sheet (of paper); leaf | 2
la pizarra | board; blackboard | 2
el diccionario | dictionary | 2
la página | page | 1
la palabra | word | 1
la frase | sentence; phrase | 2
la letra | letter (of the alphabet) | 2
el texto | text | 2
la pregunta | question | 1
la respuesta | answer | 1
el ejemplo | example | 2
el ejercicio | exercise | 2
los deberes | homework | 1
el examen | exam | 1
la prueba | test; proof | 3
la nota | mark; grade; note | 2
el error | mistake; error | 2 | fallo
la asignatura | subject (school) | 3 | materia
las matemáticas | maths; mathematics | 2 | mates
la historia | history; story | 2
la geografía | geography | 3
la ciencia | science | 2
el arte | art | 2
el idioma | language | 1
la gramática | grammar | 3
el vocabulario | vocabulary | 3
el significado | meaning | 3
el curso | course; school year | 2
la lección | lesson (unit) | 3
el tema | topic; subject | 3
el recreo | break (school); playtime | 3
los apuntes | notes (class) | 3
la duda | doubt | 3
aprobar | to pass (an exam) | 3
suspender | to fail (an exam) | 3
repasar | to revise; to review | 3
traducir | to translate | 3
`);

  t('Work', `
el trabajo | work; job | 1
la oficina | office | 1
la empresa | company; firm | 2
la fábrica | factory | 2
el jefe | boss | 1 | jefa
el empleado | employee | 3 | empleada
el sueldo | salary; wages | 3 | salario
la reunión | meeting | 2
la entrevista | interview | 3
la profesión | profession | 3
el cliente | customer; client | 2 | clienta
la experiencia | experience | 3
el paro | unemployment | 3 | desempleo
el descanso | break; rest | 2
la tarea | task; chore | 3
el éxito | success | 3
jubilado | retired | 3
ocupado | busy | 2
el abogado | lawyer | 2 | abogada
el ingeniero | engineer | 2 | ingeniera
el periodista | journalist | 3
el escritor | writer | 2 | escritora
el actor | actor | 2 | actriz
el cantante | singer | 2
el artista | artist | 2
el científico | scientist | 3 | científica
el secretario | secretary | 3 | secretaria
el dependiente | shop assistant | 3 | dependienta
el peluquero | hairdresser | 2 | peluquera
el agricultor | farmer | 3 | agricultora; granjero
el bombero | firefighter | 2 | bombera
el piloto | pilot | 3
el mecánico | mechanic | 3 | mecánica
el fontanero | plumber | 3 | fontanera; plomero
el taxista | taxi driver | 3
el veterinario | vet | 3 | veterinaria
el empresario | businessman; entrepreneur | 3 | empresaria
el ama de casa | housewife; homemaker | 3
`);

  t('Nature', `
la naturaleza | nature | 3
el mar | sea | 1
el río | river | 1
el lago | lake | 2
la montaña | mountain | 1
el bosque | forest; wood | 2
el desierto | desert | 3
el campo | countryside; field | 1
la tierra | earth; land; soil | 2
el mundo | world | 2
el planeta | planet | 3
el espacio | space | 3
la luna | moon | 2
la estrella | star | 2
el árbol | tree | 1
la flor | flower | 1
la hierba | grass; herb | 2
la piedra | stone | 2
la arena | sand | 2
el fuego | fire | 2
el aire | air | 2
la ola | wave | 3
la granja | farm | 3
el medio ambiente | environment | 3
reciclar | to recycle | 3
la energía | energy | 3
el oro | gold | 3
la madera | wood (material) | 3
el plástico | plastic | 3
el cristal | glass (material); crystal | 3 | vidrio
`);

  t('Weather', `
el tiempo | time; weather | 1
el clima | climate | 3
el sol | sun | 1
la lluvia | rain | 1
la nieve | snow | 2
el viento | wind | 2
la nube | cloud | 2
la tormenta | storm | 2
la niebla | fog | 3
el hielo | ice | 2
el cielo | sky; heaven | 2
la temperatura | temperature | 2
el grado | degree | 3
el calor | heat | 2
el paraguas | umbrella | 2
llover | to rain | 1
nevar | to snow | 2
nublado | cloudy | 2
soleado | sunny | 2
húmedo | humid; damp | 3
seco | dry | 2
mojado | wet | 3
fresco | cool; fresh | 3
hace calor | it is hot (weather) | 1
hace frío | it is cold (weather) | 1
hace sol | it is sunny | 1
hace viento | it is windy | 2
hace buen tiempo | the weather is nice | 2
hace mal tiempo | the weather is bad | 2
`);

  t('Animals', `
el animal | animal | 1
la mascota | pet | 3
el perro | dog | 1
el gato | cat | 1
el pájaro | bird | 1
el pez | fish (animal) | 1
el caballo | horse | 1
la vaca | cow | 1
la oveja | sheep | 2
el toro | bull | 2
el conejo | rabbit | 2
el ratón | mouse | 2
la gallina | hen | 2
el pato | duck | 2
el león | lion | 2
el tigre | tiger | 2
el elefante | elephant | 2
el mono | monkey | 2
el oso | bear | 2
el lobo | wolf | 3
el zorro | fox | 3
la serpiente | snake | 3
la rana | frog | 3
la tortuga | turtle; tortoise | 3
el delfín | dolphin | 3
el insecto | insect | 3
la mosca | fly | 2
el mosquito | mosquito | 3
la abeja | bee | 3
la araña | spider | 3
la mariposa | butterfly | 3
el ala | wing | 3
la cola | tail; queue | 3
salvaje | wild | 3
`);

  t('Shopping', `
la compra | shopping (groceries); purchase | 1
el dinero | money | 1
el precio | price | 1
el euro | euro | 1
el céntimo | cent | 2
la moneda | coin; currency | 3
la tarjeta | card | 1
la tarjeta de crédito | credit card | 2
el efectivo | cash | 3
el cambio | change (money); exchange | 2
el cajero automático | cash machine; ATM | 3 | cajero
el recibo | receipt | 3 | tique
el descuento | discount | 3
las rebajas | sales (reductions) | 3
la oferta | offer; special offer | 2
el regalo | gift; present | 2
el producto | product | 3
el kilo | kilo | 1
el gramo | gram | 2
el litro | litre | 2
el paquete | packet; parcel | 2
la lista | list | 2
barato | cheap | 1
caro | expensive | 1
gratis | free (no cost) | 2
rico | rich; tasty | 2
pobre | poor | 2
abierto | open | 1
cerrado | closed | 1
costar | to cost | 1
pagar | to pay | 1
comprar | to buy | 1
vender | to sell | 1
gastar | to spend (money) | 2
ahorrar | to save (money) | 3
devolver | to give back; to return (a purchase) | 3
deber | must; should; to owe | 3
prestar | to lend | 3
`);

  t('Feelings', `
el amor | love | 1
la alegría | joy | 2
el miedo | fear | 2
la sorpresa | surprise | 2
la suerte | luck | 2
la vergüenza | shame; embarrassment | 3
el sueño | dream; sleepiness | 2
el beso | kiss | 2
el abrazo | hug | 3
feliz | happy | 1
contento | glad; pleased | 1
triste | sad | 1
alegre | cheerful | 2
enfadado | angry | 2 | enojado
nervioso | nervous | 2
tranquilo | calm; quiet | 2
preocupado | worried | 2
asustado | scared; frightened | 3
cansado | tired | 1
aburrido | bored; boring | 2
orgulloso | proud | 3
enamorado | in love | 3
solo | alone; lonely | 2
tímido | shy | 3
reír | to laugh | 2 | reírse
llorar | to cry | 2
sonreír | to smile | 3
odiar | to hate | 3
preocuparse | to worry | 3
divertirse | to have fun | 2
echar de menos | to miss (someone) | 3 | extrañar
tener miedo | to be afraid | 2
tener hambre | to be hungry | 1
tener sed | to be thirsty | 1
tener sueño | to be sleepy | 2
tener frío | to be cold (person) | 2
tener calor | to be hot (person) | 2
tener razón | to be right | 3
tener prisa | to be in a hurry | 3
`);

  t('Technology', `
el ordenador | computer | 1 | computadora; computador
el portátil | laptop | 2
el móvil | mobile phone | 1 | celular; teléfono móvil
el teléfono | telephone; phone | 1
la pantalla | screen | 2
el teclado | keyboard | 2
la impresora | printer | 3
el cargador | charger | 3
la batería | battery; drums | 3
los auriculares | headphones; earphones | 3 | cascos
internet | internet | 1
el wifi | wifi | 2
las redes sociales | social media | 3
la página web | website; web page | 2
el enlace | link | 3
el correo electrónico | email | 1 | correo; email
el mensaje | message | 2
la contraseña | password | 3
el archivo | file | 3
el programa | program; programme | 2
la aplicación | app; application | 2 | app
el videojuego | video game | 2
el vídeo | video | 2 | video
la llamada | call (phone) | 2
el número de teléfono | phone number | 2
la máquina | machine | 3
en línea | online | 3
descargar | to download | 3
enviar | to send | 2 | mandar
recibir | to receive | 3
imprimir | to print | 3
`);

  t('Hobbies', `
el tiempo libre | free time | 2
la afición | hobby | 3 | pasatiempo; hobby
el deporte | sport | 1
el fútbol | football; soccer | 1
el baloncesto | basketball | 2
el tenis | tennis | 2
la natación | swimming | 2
el baile | dance; dancing | 2
el balón | ball (large) | 3
la pelota | ball (small) | 2
el partido | match (game) | 2
el equipo | team; equipment | 2
el jugador | player | 2 | jugadora
el entrenador | coach; trainer | 3 | entrenadora
el gol | goal (in sport) | 2
la carrera | race; degree course; career | 3
el premio | prize | 3
la música | music | 1
la canción | song | 1
el concierto | concert | 2
el instrumento | instrument | 3
la guitarra | guitar | 2
el piano | piano | 2
la película | film; movie | 1 | peli
la serie | series | 2
la novela | novel | 3
el cuento | tale; short story | 3
el periódico | newspaper | 2 | diario
la revista | magazine | 2
las noticias | news | 2
el anuncio | advert; announcement | 3
el juego | game | 1
el juguete | toy | 2
el ajedrez | chess | 3
el dibujo | drawing | 2
la fiesta | party; festival | 1
el paseo | walk; stroll | 3
bailar | to dance | 1
cantar | to sing | 1
nadar | to swim | 1
dibujar | to draw | 2
pintar | to paint | 2
esquiar | to ski | 3
montar | to ride; to assemble | 3
pasear | to go for a walk | 2
hacer deporte | to do sport | 2
`);

  t('Countries', `
el país | country | 1
España | Spain | 1
Francia | France | 1
Alemania | Germany | 1
Italia | Italy | 1
Portugal | Portugal | 2
Inglaterra | England | 1
el Reino Unido | United Kingdom; UK | 2
los Estados Unidos | United States; USA | 1
México | Mexico | 2 | Méjico
Argentina | Argentina | 2
China | China | 2
Europa | Europe | 2
América | America (the continent) | 3
español | Spanish | 1 | castellano
inglés | English | 1
francés | French | 1
alemán | German | 1
italiano | Italian | 2
portugués | Portuguese | 2
chino | Chinese | 3
europeo | European | 3
el extranjero | foreigner; abroad | 3 | extranjera
la nacionalidad | nationality | 3
la frontera | border | 3
la bandera | flag | 3
la capital | capital (city) | 3
la región | region | 3
internacional | international | 3
`);

  t('Society', `
la idea | idea | 1
el problema | problem | 1
la solución | solution | 3
la razón | reason | 2
la verdad | truth | 1
la mentira | lie | 3
la cultura | culture | 3
el gobierno | government | 3
la ley | law | 3
la guerra | war | 3
la paz | peace | 3
la libertad | freedom; liberty | 3
la costumbre | custom; habit | 3
la opinión | opinion | 2
el consejo | advice; piece of advice | 3
la ayuda | help | 1
el favor | favour | 2
la culpa | fault; blame | 3
el peligro | danger | 3
la seguridad | safety; security | 3
la información | information | 2
la forma | shape; form | 3
la manera | way (of doing); manner | 3 | modo
el tipo | type; kind | 2
la parte | part | 2
el lado | side | 3
el resultado | result | 3
la diferencia | difference | 3
la oportunidad | opportunity; chance | 3
el plan | plan | 2
la decisión | decision | 3
la conversación | conversation | 2
el silencio | silence | 3
el ruido | noise | 2
el olor | smell | 3
el punto | point; dot; full stop | 3
la línea | line | 3
el nivel | level | 3
la situación | situation | 3
la relación | relationship; relation | 3
la amistad | friendship | 3
la educación | education; manners | 3
la mayoría | majority; most | 3
el ladrón | thief | 3 | ladrona
la invitación | invitation | 3
la visita | visit | 2
la broma | joke | 3 | chiste
el secreto | secret | 3
`);

  t('Adjectives', `
bueno | good | 1 | buen
malo | bad | 1
grande | big; large | 1 | gran
pequeño | small; little | 1
alto | tall; high | 1
rizado | curly | 2
bajo | short (height); low | 1
largo | long | 1
corto | short (length) | 1
gordo | fat | 2
delgado | thin; slim | 2 | flaco
guapo | handsome; good-looking | 1
bonito | pretty; nice | 1 | lindo
feo | ugly | 1
hermoso | beautiful | 3 | bello
joven | young | 1
viejo | old | 1
mayor | older; elderly | 2
nuevo | new | 1
antiguo | old (of things); antique; former | 2
moderno | modern | 2
fácil | easy | 1
difícil | difficult | 1
importante | important | 1
interesante | interesting | 1
divertido | fun; entertaining | 1
gracioso | funny | 2
simpático | nice (person); friendly | 1
antipático | unfriendly; unpleasant | 3
amable | kind | 2
agradable | pleasant | 3
inteligente | intelligent | 1
listo | clever; ready | 2
tonto | silly; stupid | 2
trabajador | hard-working | 2
perezoso | lazy | 3 | vago
serio | serious | 2
educado | polite | 3
generoso | generous | 3
valiente | brave | 3
cariñoso | affectionate; loving | 3
ordenado | tidy | 3
fuerte | strong | 1
débil | weak | 3
rápido | fast; quick | 1
lento | slow | 1
caliente | hot | 1
frío | cold | 1
limpio | clean | 1
sucio | dirty | 1
lleno | full | 2
vacío | empty | 2
cómodo | comfortable | 2
duro | hard (not soft) | 2
pesado | heavy; annoying | 2
ligero | light (weight) | 3
ancho | wide | 3
estrecho | narrow; tight | 3
libre | free (not busy, not taken) | 2
posible | possible | 2
imposible | impossible | 2
necesario | necessary | 3
seguro | safe; sure | 2
peligroso | dangerous | 3
correcto | correct; right | 2
falso | false; fake | 3
verdadero | true | 3 | cierto
igual | equal; the same | 2
diferente | different | 1 | distinto
mismo | same | 2
parecido | similar | 3 | similar
normal | normal | 1
raro | strange; rare | 2 | extraño
especial | special | 2
típico | typical | 3
famoso | famous | 2
elegante | elegant; smart | 3
perfecto | perfect | 2
genial | great; brilliant | 2
estupendo | wonderful | 3
fantástico | fantastic | 2
excelente | excellent | 3
increíble | incredible; amazing | 3
horrible | horrible; awful | 2
preferido | favourite | 1 | favorito
mejor | better; best | 1
peor | worse; worst | 2
próximo | next | 2
principal | main | 3
único | unique; only | 3
sencillo | simple | 3 | simple
complicado | complicated | 3
útil | useful | 3
roto | broken | 2
vivo | alive; lively | 3
muerto | dead | 3
urgente | urgent | 3
`);

  t('Verbs', `
ser | to be (permanent: who, what) | 1
estar | to be (state, place) | 1
hay | there is; there are | 1
tener | to have (to own) | 1
haber | to have (auxiliary) | 3
tener que | to have to | 1
hay que | one must; it is necessary to | 3
hacer | to do; to make | 1
ir | to go | 1
venir | to come | 1
poder | to be able to; can | 1
querer | to want; to love (a person) | 1
saber | to know (a fact, how to) | 1
conocer | to know (a person, a place) | 1
decir | to say; to tell | 1
hablar | to speak; to talk | 1
ver | to see; to watch | 1
mirar | to look at | 1
oír | to hear | 2
escuchar | to listen | 1
dar | to give | 1
poner | to put | 1
tomar | to take; to have (a drink) | 1
coger | to grab; to catch (a bus) | 2 | agarrar
llevar | to carry; to wear | 1
traer | to bring | 2
comer | to eat | 1
beber | to drink | 1
desayunar | to have breakfast | 1
almorzar | to have lunch (in Spain also a mid-morning snack) | 3
cenar | to have dinner | 1
cocinar | to cook | 1
preparar | to prepare | 2
vivir | to live | 1
trabajar | to work | 1
estudiar | to study | 1
aprender | to learn | 1
enseñar | to teach; to show | 2
leer | to read | 1
escribir | to write | 1
entender | to understand | 1 | comprender
pensar | to think | 1
creer | to believe | 1
preguntar | to ask (a question) | 1
responder | to answer; to reply | 2 | contestar
pedir | to ask for; to order | 1
necesitar | to need | 1
gustar | to like (to be pleasing) | 1
encantar | to love (a thing, an activity) | 2
preferir | to prefer | 1
llamar | to call | 1
llamarse | to be called | 1
llegar | to arrive | 1
salir | to go out; to leave | 1
entrar | to enter; to go in | 1
volver | to return; to come back | 1 | regresar
irse | to go away | 2
pasar | to pass; to spend (time); to happen | 1
quedar | to arrange to meet; to be left | 2
subir | to go up; to upload | 2
bajar | to go down; to get off | 2
abrir | to open | 1
cerrar | to close | 1
empezar | to start | 1
comenzar | to begin | 2
terminar | to finish | 1
acabar | to end; to have just (acabar de) | 3
seguir | to follow; to carry on | 2
parar | to stop | 2
esperar | to wait; to hope | 1
buscar | to look for | 1
encontrar | to find | 1
perder | to lose; to miss (a train) | 2
ganar | to win; to earn | 2
jugar | to play (a game, a sport) | 1
tocar | to touch; to play (an instrument) | 2
dormir | to sleep | 1
despertarse | to wake up | 1
levantarse | to get up | 1
acostarse | to go to bed | 2
ducharse | to have a shower | 1
bañarse | to have a bath; to go for a swim | 2
lavar | to wash | 1
lavarse | to wash oneself | 2
limpiar | to clean | 1
sentarse | to sit down | 2
caminar | to walk | 1 | andar
correr | to run | 1
saltar | to jump | 3
caer | to fall | 3 | caerse
mover | to move | 3
volar | to fly | 3
cruzar | to cross | 2
girar | to turn | 2 | doblar
usar | to use | 1 | utilizar
ayudar | to help | 1
cambiar | to change | 2
probar | to taste; to try out | 2
intentar | to try (to attempt) | 3
conseguir | to get; to achieve | 3
recordar | to remember; to remind | 2
olvidar | to forget | 2
sentir | to feel; to be sorry | 2
parecer | to seem; to look like | 3
nacer | to be born | 2
morir | to die | 2
crecer | to grow | 3
casarse | to get married | 3
invitar | to invite | 2
celebrar | to celebrate | 3
elegir | to choose | 2 | escoger
decidir | to decide | 3
explicar | to explain | 2
contar | to count; to tell (a story) | 3
repetir | to repeat | 2
practicar | to practise | 2
mostrar | to show | 3
recomendar | to recommend | 3
permitir | to allow | 3
dejar | to leave (a thing); to let | 2
romper | to break | 3
arreglar | to fix; to tidy | 3 | reparar
construir | to build | 3
crear | to create | 3
cortar | to cut | 2
encender | to switch on; to light | 3 | prender
apagar | to switch off; to put out | 3
tirar | to throw; to pull | 3
llenar | to fill | 3
añadir | to add | 3
quitar | to remove; to take away | 3
sacar | to take out | 3
guardar | to keep; to put away; to save (a file) | 3
firmar | to sign | 3
rellenar | to fill in (a form) | 3
aceptar | to accept | 3
ofrecer | to offer | 3
compartir | to share | 3
participar | to take part | 3
organizar | to organise | 3
durar | to last | 3
tardar | to take (time); to take long | 3
ocurrir | to occur; to happen | 3 | suceder
significar | to mean | 3
importar | to matter | 3
molestar | to bother; to annoy | 3
funcionar | to function; to work (machine) | 3
soñar | to dream | 3
discutir | to argue; to discuss | 3
saludar | to greet | 3
presentar | to introduce; to present | 3
perdonar | to forgive | 3
mentir | to lie (not tell the truth) | 3
robar | to steal | 3
fumar | to smoke | 3
poner la mesa | to lay the table | 3
hacer la compra | to do the shopping | 2
ir de compras | to go shopping | 2
estar de acuerdo | to agree | 3
darse cuenta | to realise | 3
equivocarse | to make a mistake; to be wrong | 3
relajarse | to relax | 3
`);

  t('Adverbs', `
muy | very | 1
bien | well | 1
mal | badly | 1
aquí | here | 1 | acá
allí | there | 1 | allá
ahí | there (near you) | 2
cerca | near; nearby | 1
lejos | far | 1
arriba | up; upstairs | 2
abajo | down; downstairs | 2
dentro | inside | 2 | adentro
fuera | outside | 2 | afuera
siempre | always | 1
nunca | never | 1 | jamás
a veces | sometimes | 1
a menudo | often | 2
normalmente | normally; usually | 2
casi | almost | 2
ya | already | 1
todavía | still; yet | 2 | aún
todavía no | not yet | 2 | aún no
pronto | soon | 1
tarde | late | 1
temprano | early | 1
luego | later; then | 1
después | afterwards | 1
antes | earlier; before | 1
entonces | then (at that time); so | 2
ahora mismo | right now | 2
de repente | suddenly | 3
por fin | at last; finally | 2
de nuevo | again | 2 | otra vez
también | also; too | 1
tampoco | neither; not either | 2
sí | yes | 1
no | no; not | 1
quizás | maybe; perhaps | 2 | quizá; tal vez
solamente | only | 1 | solo; sólo
además | besides; in addition | 2
así | like this; so | 2
despacio | slowly | 2
juntos | together | 2
realmente | really | 3
seguramente | probably | 3 | probablemente
por lo menos | at least | 3 | al menos
recientemente | recently | 3 | hace poco
sobre todo | above all | 3
más o menos | more or less | 2
en casa | at home | 1
`);

  t('Prepositions', `
a | to; at | 1
de | of; from | 1
en | in; on; at | 1
con | with | 1
sin | without | 1
para | for (purpose, recipient); in order to | 1
por | for (cause, exchange); through; by | 1
sobre | on; about | 2
entre | between; among | 2
hasta | until; as far as | 1
desde | since; from (a point) | 2
hacia | towards | 3
durante | during | 2
contra | against | 3
según | according to | 3
debajo de | under; underneath | 2
encima de | on top of; above | 2
delante de | in front of | 2
detrás de | behind | 2
al lado de | next to | 1
enfrente de | opposite | 2 | frente a
cerca de | close to | 2
lejos de | far from | 2
dentro de | within; inside of | 3
antes de | before | 2
después de | after | 2
en vez de | instead of | 3 | en lugar de
excepto | except | 3 | salvo; menos
`);

  t('Conjunctions', `
y | and | 1 | e
o | or | 1 | u
pero | but | 1
porque | because | 1
que | that (conjunction); which; who | 1
si | if | 1
cuando | when (conjunction) | 1
como | as; like | 1
donde | where (relative) | 2
aunque | although | 2
mientras | while | 2
ni | nor; neither | 2
así que | so (therefore) | 2
por eso | that is why; therefore | 2
por ejemplo | for example | 1
sino | but rather | 3
sin embargo | however | 3
para que | so that | 3
`);

  t('Question words', `
qué | what | 1
quién | who | 1 | quiénes
cómo | how | 1
dónde | where | 1
cuándo | when | 1
por qué | why | 1
cuánto | how much | 1
cuántos | how many | 1 | cuántas
cuál | which; which one | 1 | cuáles
adónde | where to | 2 | a dónde
de dónde | where from | 2
cuánto tiempo | how long | 2
para qué | what for | 3
de quién | whose | 3
`);

  t('Pronouns', `
yo | I | 1
tú | you (informal, one person) | 1
usted | you (formal, one person) | 1
él | he | 1
ella | she | 1
nosotros | we | 1 | nosotras
vosotros | you (informal, several people) | 1 | vosotras
ustedes | you (formal, several people) | 2
ellos | they | 1 | ellas
me | me; myself | 1
te | you (object, informal); yourself | 1
lo | him; it (object) | 2
le | to him; to her | 3
nos | us; ourselves | 2
os | you (object, several people) | 3
les | to them | 3
se | oneself; himself; herself | 3
mí | me (after a preposition) | 3
ti | you (after a preposition) | 3
conmigo | with me | 2
contigo | with you | 2
mi | my | 1
tu | your (informal, one owner) | 1
su | his; her; their | 1
nuestro | our | 1
vuestro | your (informal, several owners) | 2
mío | mine | 2
tuyo | yours | 2
un | a; an | 1 | una
este | this | 1 | esta
ese | that | 1 | esa
aquel | that (over there) | 2 | aquella
esto | this (thing) | 1
eso | that (thing) | 1
estos | these | 2 | estas
esos | those | 2 | esas
algo | something | 1
alguien | someone | 1
nada | nothing | 1
nadie | nobody; no one | 1
todo | everything; all | 1
todos | everyone; everybody | 1 | todo el mundo
cada | each; every | 1
otro | other; another | 1
alguno | some; any | 2 | algún
ninguno | none; no (not any) | 2 | ningún
ambos | both | 3 | los dos
varios | several | 2
`);

  t('Quantities', `
mucho | a lot; much; many | 1
poco | little; few | 1
un poco | a little; a bit | 1
más | more | 1
menos | less; fewer; minus | 1
bastante | enough; quite | 2
demasiado | too much; too | 2
tan | so (to such a degree) | 2
tanto | so much; so many | 3
medio | half (a) | 2
más de | more than | 2
la cantidad | quantity; amount | 2
el tamaño | size | 2
el peso | weight | 3
la altura | height | 3
el centímetro | centimetre | 3
el resto | rest (remainder) | 3
`);

  t('Phrases', `
hola | hello; hi | 1
adiós | goodbye; bye | 1
buenos días | good morning | 1
buenas tardes | good afternoon; good evening | 1
buenas noches | good night | 1
hasta luego | see you later | 1
hasta mañana | see you tomorrow | 1
hasta pronto | see you soon | 2
gracias | thank you; thanks | 1
muchas gracias | thank you very much | 1
de nada | you're welcome | 1
por favor | please | 1
perdón | sorry; excuse me | 1
lo siento | I'm sorry | 1
disculpe | excuse me (formal) | 2
vale | OK; all right | 1 | de acuerdo
por supuesto | of course | 2 | claro
qué tal | how are things; how is it going | 1
cómo estás | how are you | 1
cómo te llamas | what is your name | 1
me llamo | my name is | 1
encantado | pleased to meet you | 1 | encantada; mucho gusto
bienvenido | welcome | 2 | bienvenida
igualmente | likewise; same to you | 2
felicidades | congratulations | 2 | enhorabuena
feliz cumpleaños | happy birthday | 1
feliz Navidad | merry Christmas; happy Christmas | 2
buen viaje | have a good trip | 2
buena suerte | good luck | 2
que aproveche | enjoy your meal | 2 | buen provecho
no pasa nada | it doesn't matter; no problem | 2
no sé | I don't know | 1
no entiendo | I don't understand | 1
creo que sí | I think so | 2
me gusta | I like | 1
me gustaría | I would like | 2 | quisiera
cuánto cuesta | how much does it cost | 1 | cuánto es
qué hora es | what time is it | 1
cómo se dice | how do you say | 2
qué pena | what a pity | 2 | qué lástima
qué bien | how nice; great | 2
ojalá | I hope so; if only | 3
socorro | help (shout) | 3
venga | come on | 3 | vamos
oye | hey; listen | 3
dígame | hello (answering the phone) | 3 | diga
`);

  // the words the sentences, talks and stories had and the game did not teach (the owner: every word seen can be met)
  t('Adjectives', `
separado | separate | 2
maravilloso | marvellous; wonderful | 2
delicioso | delicious | 1
blando | soft (not hard) | 2
popular | popular | 1
justo | fair; just | 2
loco | crazy; mad | 1
automático | automatic | 1
`);
  t('Phrases', `
la atención | attention | 1
`);
  t('Feelings', `
la sensación | sensation; feeling | 2
`);
  t('Animals', `
la jirafa | giraffe | 2
`);
  t('Food', `
el pastel | cake (small); pastry | 1
la mayonesa | mayonnaise | 2
el falafel | falafel | 1
el pomelo | grapefruit | 3 | toronja
`);
  t('Numbers', `
ochocientos | eight hundred | 2
`);
  t('Countries', `
Asia | Asia | 1
`);
  t('Verbs', `
soplar | to blow | 2
mojarse | to get wet | 2
peinarse | to comb your hair | 2
interesar | to interest | 2
reposar | to stand (dough); to rest | 3
pronunciar | to pronounce | 2
corregir | to correct | 2
apetecer | to fancy; to feel like | 3
comparar | to compare | 1
`);
  t('Hobbies', `
el circo | circus | 1
el entrenamiento | training; workout | 2
el festival | festival | 1
`);
  t('City', `
el zoo | zoo | 1 | zoológico
el quiosco | kiosk; newsstand | 2 | kiosco
`);
  t('Home', `
el cubo | bucket | 2 | cubeta;balde
el martillo | hammer | 3
el agujero | hole | 2 | hoyo
`);
  t('Adverbs', `
exactamente | exactly | 2
por desgracia | sadly; unfortunately | 3 | desgraciadamente
atrás | back; backwards | 2
`);
  t('People', `
el deportista | athlete | 2 | atleta
`);
  t('Technology', `
la tableta | tablet (computer) | 1 | tablet
`);
  t('School', `
la informática | computer science; IT | 3 | computación
la guardería | nursery; daycare | 3
`);
  t('Shopping', `
gratuito | free (of charge) | 2
el modelo | model | 1
`);
  t('Travel', `
despegar | to take off (plane) | 3
`);
  t('Work', `
el proyecto | project | 1
el evento | event | 1
`);

  b('B1', 'People', `
el candidato | candidate | 1 | candidata
el capitán | captain | 1 | capitana
el campeón | champion | 1 | campeona
el enemigo | enemy | 1 | enemiga
el fantasma | ghost | 2
el inmigrante | immigrant | 1
el juez | judge | 2 | jueza
el fotógrafo | photographer | 1 | fotógrafa
el político | politician | 1
el sacerdote | priest | 2 | cura
el príncipe | prince | 1
la princesa | princess | 1
el prisionero | prisoner | 1 | prisionera; preso
el desconocido | stranger | 2 | desconocida
el aficionado | fan; supporter | 2 | aficionada; hincha
la víctima | victim | 1
el voluntario | volunteer | 1 | voluntaria
el ciudadano | citizen | 2 | ciudadana
el líder | leader | 1
el miembro | member | 1
el experto | expert | 1 | experta
el principiante | beginner | 2
el ganador | winner | 2 | ganadora
el perdedor | loser | 2 | perdedora
el invitado | guest | 2 | invitada
`);

  b('B1', 'Family', `
la infancia | childhood | 2 | niñez
el matrimonio | marriage; married couple | 2
la generación | generation | 1
la juventud | youth | 2
el divorcio | divorce | 1
divorciarse | to get divorced | 2
comprometido | engaged (to marry); committed | 2
el embarazo | pregnancy | 3
el gemelo | twin | 2 | gemela; mellizo
criar | to raise (a child); to breed | 2
adoptar | to adopt | 1
`);

  b('B1', 'Feelings', `
asombrado | amazed | 2
la ambición | ambition | 1
ambicioso | ambitious | 1
molesto | annoyed; annoying | 2
la actitud | attitude | 1
la creencia | belief | 2
calmar | to calm (down) | 1 | tranquilizar
confundido | confused | 1
decidido | determined | 2
decepcionado | disappointed | 2
avergonzado | embarrassed; ashamed | 2
la emoción | emotion; excitement | 1
asustar | to frighten; to scare | 2
agradecido | grateful | 2
la felicidad | happiness | 2
la intención | intention | 1
solitario | lonely; solitary | 2
el placer | pleasure | 2
relajado | relaxed | 1
disgustado | upset | 2
el respeto | respect | 1
respetar | to respect | 1
la preocupación | worry; concern | 2
la confianza | trust; confidence | 2
celoso | jealous | 2
culpable | guilty | 2
estresado | stressed | 1
emocionado | excited; moved | 2
la esperanza | hope | 2
el enfado | anger | 2 | enojo
enfadarse | to get angry | 2 | enojarse
sensible | sensitive | 2
la tristeza | sadness | 2
enamorarse | to fall in love | 2
satisfecho | satisfied | 2
`);

  b('B1', 'Body', `
el dedo del pie | toe | 2
la respiración | breathing | 2
el aliento | breath | 3
la cintura | waist | 2
la ceja | eyebrow | 2
el pulmón | lung | 2
el puño | fist | 2
el pulgar | thumb | 2
el sudor | sweat | 2
sudar | to sweat | 2
`);

  b('B1', 'Health', `
el síntoma | symptom | 1
el tratamiento | treatment | 1
la emergencia | emergency | 1 | urgencia
herir | to injure; to wound | 2 | lesionar
herido | injured; wounded | 2
doloroso | painful | 2
pálido | pale | 1
el veneno | poison | 2
venenoso | poisonous | 2
la forma física | fitness | 2
sangrar | to bleed | 2
la presión | pressure; blood pressure | 1
la dieta | diet | 1
recuperarse | to recover | 2
agotado | exhausted; sold out | 2
`);

  b('B1', 'Clothes', `
el disfraz | costume (fancy dress) | 3
la tela | cloth; fabric | 2
el guante | glove | 2
la manga | sleeve | 2
el pañuelo | handkerchief; scarf | 2
probarse | to try on | 2
de moda | fashionable; in fashion | 2
anticuado | old-fashioned | 2
suelto | loose | 2
la cartera | wallet | 2 | billetera
el uniforme | uniform | 1
el pendiente | earring | 2 | arete
la joya | jewel | 2
el diamante | diamond | 1
`);

  b('B1', 'Food', `
la mezcla | mixture; mix | 2
la especia | spice | 2
el vinagre | vinegar | 1
la calabaza | pumpkin | 2
el guisante | pea | 2 | arveja
la alubia | bean | 2 | judía; frijol
el melón | melon | 1
la almendra | almond | 2
el salmón | salmon | 1
el guiso | stew | 2
el aperitivo | snack; aperitif | 2
la merienda | afternoon snack | 2
maduro | ripe; mature | 2
podrido | rotten | 3
congelado | frozen | 2
`);

  b('B1', 'Drinks', `
alcohólico | alcoholic | 1
borracho | drunk | 2
el champán | champagne | 1
el cóctel | cocktail | 1
la limonada | lemonade | 1
el batido | milkshake; smoothie | 2
brindar | to toast (with drinks) | 3
la resaca | hangover | 3
sediento | thirsty | 2
`);

  b('B1', 'Eating', `
hornear | to bake | 2
freír | to fry | 2
verter | to pour | 3 | echar
la olla | pot (cooking) | 2
hervir | to boil | 2
mezclar | to mix | 2
picar | to chop; to snack; to sting | 2
calentar | to heat; to warm up | 2
enfriar | to cool | 2
congelar | to freeze | 2
fregar | to wash up; to scrub | 2
alimentar | to feed | 2
`);

  b('B1', 'Home', `
el estante | shelf | 2 | repisa
la valla | fence | 2
la tubería | pipe | 2
el polvo | dust; powder | 2
la suciedad | dirt | 2
el desorden | mess | 2 | lío
el barro | mud | 2 | lodo
el clavo | nail (metal) | 2
la aguja | needle | 2
la cuerda | rope; string | 2
la cadena | chain; channel (TV) | 2
el hierro | iron (metal) | 2
planchar | to iron | 2
vaciar | to empty | 2
decorar | to decorate | 1
colgar | to hang; to hang up | 2
doblar | to fold; to bend; to turn | 2
la propiedad | property | 1
la casa de campo | cottage; country house | 2
`);

  b('B1', 'Furniture', `
la cuna | cot; cradle | 2
el marco | frame | 2
el colchón | mattress | 2
el fregadero | sink (kitchen) | 3
el congelador | freezer | 2
el secador | hairdryer | 2
`);

  b('B1', 'City', `
el tribunal | court (of law) | 2
la cárcel | prison | 2 | prisión
la estatua | statue | 1
el rascacielos | skyscraper | 2
la obra | building work; play (theatre); work (of art) | 2
la papelera | litter bin | 2
el cementerio | cemetery | 1
el palacio | palace | 1
la población | population | 2
urbano | urban | 1
el contenedor | container; large bin | 1
`);

  b('B1', 'Shopping', `
la marca | brand; mark | 2
hacer cola | to queue | 2
la etiqueta | label; tag | 2
el lujo | luxury | 2
el pago | payment | 2
el gasto | expense; spending | 2
la ganga | bargain | 3
el cajero | cashier; cash machine | 2 | cajera
la devolución | return; refund | 2
la factura | invoice; bill | 2
consumir | to consume | 1
el comercio | trade; commerce; shop | 2
la garantía | guarantee; warranty | 1
el pedido | order (purchase) | 2
entregar | to deliver; to hand in | 2
`);

  b('B1', 'Transport', `
el helicóptero | helicopter | 1
el neumático | tyre | 3 | llanta
el combustible | fuel | 2
la vela | sail; candle | 2
navegar | to sail; to browse (internet) | 2
el cinturón de seguridad | seatbelt | 2
frenar | to brake | 2
el freno | brake | 2
acelerar | to speed up; to accelerate | 1
chocar | to crash; to bump into | 2
la furgoneta | van | 2 | camioneta
el crucero | cruise; cruise ship | 2
transportar | to transport | 1
el túnel | tunnel | 1
`);

  b('B1', 'Travel', `
la expedición | expedition | 1
explorar | to explore | 1
el turismo | tourism | 1
acampar | to camp | 2
la atracción | attraction | 1
el visado | visa | 2 | visa
la estancia | stay | 2 | estadía
la temporada | season (period) | 2
la ruta | route | 1
el recorrido | tour; route | 2
recorrer | to travel around; to tour | 2
`);

  b('B1', 'Weather', `
el huracán | hurricane | 1
la inundación | flood | 2
inundar | to flood | 2
suave | soft; mild; smooth | 2
el trueno | thunder | 2
el relámpago | lightning | 2 | rayo
la ola de calor | heatwave | 2
el pronóstico | forecast | 3
la humedad | humidity; damp | 2
la gota | drop (of liquid) | 2
el terremoto | earthquake | 2
brillar | to shine | 2
caluroso | hot (weather) | 2
`);

  b('B1', 'Nature', `
el carbón | coal | 2
la rama | branch | 2
la semilla | seed | 2
la superficie | surface | 2
la cueva | cave | 2
la roca | rock | 1
el césped | lawn | 2
la raíz | root | 2
medioambiental | environmental | 2
la contaminación | pollution | 2
contaminar | to pollute | 2
el petróleo | oil (crude) | 2
la sombra | shade; shadow | 2
el amanecer | sunrise; dawn | 2
el atardecer | sunset; dusk | 2 | puesta de sol
el volcán | volcano | 1
la llama | flame | 2
el humo | smoke | 2
quemar | to burn | 2
el incendio | fire (blaze) | 2
`);

  b('B1', 'Animals', `
la pluma | feather; pen | 2
la caza | hunting; hunt | 2
cazar | to hunt | 2
morder | to bite | 2
la hormiga | ant | 2
el águila | eagle | 2
la paloma | pigeon; dove | 2
la ballena | whale | 2
el tiburón | shark | 2
la jaula | cage | 2
el nido | nest | 2
la pata | leg (animal); paw | 2
la especie | species | 2
`);

  b('B1', 'Countries', `
la nación | nation | 1
el continente | continent | 1
occidental | western | 2
oriental | eastern | 2
mundial | worldwide; global | 2
nativo | native | 1
británico | British | 1
estadounidense | American (from the US) | 3
`);

  b('B1', 'School', `
académico | academic | 1
el logro | achievement | 3
el capítulo | chapter | 2
la definición | definition | 1
graduarse | to graduate | 2
el laboratorio | laboratory | 1
la literatura | literature | 1
el poema | poem | 1
la poesía | poetry | 1
la traducción | translation | 1
la investigación | research; investigation | 2
investigar | to investigate; to research | 1
analizar | to analyse | 1
la conclusión | conclusion | 1
el resumen | summary | 2
la comparación | comparison | 1
la presentación | presentation | 1
cualificado | qualified | 2
el líquido | liquid | 1
el porcentaje | percentage | 1
calcular | to calculate | 1
medir | to measure | 2
pesar | to weigh | 2
concentrarse | to concentrate | 1
la inteligencia | intelligence | 1
el conocimiento | knowledge | 2
la habilidad | skill; ability | 2
el talento | talent | 1
talentoso | talented | 1
básico | basic | 1
avanzado | advanced | 1
`);

  b('B1', 'Work', `
anunciar | to announce; to advertise | 1
la solicitud | application | 2
solicitar | to apply for; to request | 2
la campaña | campaign | 2
el contrato | contract | 1
contratar | to hire | 2
despedir | to fire (dismiss); to see off | 2
el empleo | employment; job | 2
desempleado | unemployed | 2 | parado
jubilarse | to retire | 3
el gerente | manager | 2
el beneficio | profit; benefit | 2
el impuesto | tax | 2
la responsabilidad | responsibility | 1
responsable | responsible | 1
el turno | shift; turn | 2
la huelga | strike | 3
experimentado | experienced | 1
el currículum | CV | 1
el puesto | post; position; stall | 2
el fracaso | failure | 2
fracasar | to fail | 2
el objetivo | aim; objective | 1
la meta | goal; finish line | 2
el esfuerzo | effort | 2
exportar | to export | 1
invertir | to invest | 2
la economía | economy | 1
económico | economic; cheap | 1
financiero | financial | 1
la deuda | debt | 2
la competencia | competition | 2
competitivo | competitive | 1
el vendedor | seller; salesperson | 2 | vendedora
`);

  b('B1', 'Hobbies', `
la colección | collection | 1
coleccionar | to collect | 1
el documental | documentary | 1
el tambor | drum | 2
el episodio | episode | 1
la exposición | exhibition | 1
entretener | to entertain | 2
el ocio | leisure | 2
la magia | magic | 1
el truco | trick | 2
la fotografía | photography; photograph | 1
la escultura | sculpture | 1
el juego de mesa | board game | 2
la pesca | fishing | 2
pescar | to fish | 2
escalar | to climb | 2
el senderismo | hiking | 2
patinar | to skate | 2
el espectáculo | show | 2
actuar | to act; to perform | 1
el escenario | stage; setting | 2
el público | audience; public | 1
aplaudir | to clap; to applaud | 2
el ritmo | rhythm | 2
el personaje | character | 2
el canal | channel | 1
el torneo | tournament | 2
marcar | to score; to dial; to mark | 2
la victoria | victory | 1
lanzar | to launch; to throw | 2
dar una patada | to kick | 2
la celebración | celebration | 1
la ceremonia | ceremony | 1
los fuegos artificiales | fireworks | 2
`);

  b('B1', 'Technology', `
el acceso | access | 1
acceder | to access | 1
adjuntar | to attach (a file) | 2
hacer clic | to click | 1
teclear | to type | 2
la versión | version | 1
la actualización | update | 2
actualizar | to update | 2
la conexión | connection | 1
cargar | to charge (a battery); to load | 2
la red social | social network | 2
borrar | to delete; to erase | 2
grabar | to record | 2
técnico | technical; technician | 1
la técnica | technique | 1
el mando a distancia | remote control | 2
la función | function | 1
el diseño | design | 2
diseñar | to design | 2
explotar | to explode; to exploit | 1
la carpeta | folder | 2
`);

  b('B1', 'Society', `
el acuerdo | agreement | 2
arrestar | to arrest | 1 | detener
el ambiente | atmosphere | 2
la autoridad | authority | 1
la batalla | battle | 1
prohibir | to ban; to forbid | 2
la elección | election; choice | 1
la religión | religion | 1
religioso | religious | 1
rezar | to pray | 2
la oración | prayer; sentence | 2
pacífico | peaceful | 1
la lucha | struggle; fight | 2
luchar | to fight; to struggle | 2
el arma | weapon | 2
disparar | to shoot; to fire | 2
el asesinato | murder | 2
violento | violent | 1
la violencia | violence | 1
el robo | robbery; theft | 2
juzgar | to judge | 2
ilegal | illegal | 1
inocente | innocent | 1
castigar | to punish | 2
el castigo | punishment | 2
la política | politics; policy | 1
votar | to vote | 1
el voto | vote | 1
la fuerza | strength; force | 2
influir | to influence | 2
la pobreza | poverty | 2
la comunidad | community | 1
la protesta | protest | 1
protestar | to protest; to complain | 1
la queja | complaint | 2
quejarse | to complain | 2
la prensa | press | 2
el titular | headline | 2
donar | to donate | 1
histórico | historic; historical | 1
el riesgo | risk | 2
amenazar | to threaten | 2
engañar | to deceive; to cheat on | 2
hacer trampa | to cheat | 2
la discusión | argument; discussion | 1
`);

  b('B1', 'Adjectives', `
consciente | aware; conscious | 2
descuidado | careless | 2
práctico | practical; handy | 1
actual | current; present-day | 2
profundo | deep | 2
esencial | essential | 1
conocido | familiar; well-known | 2
honesto | honest | 1 | honrado
impresionante | impressive | 2
obvio | obvious | 1
oficial | official | 1
preparado | prepared; ready | 1
anterior | previous | 2
privado | private | 1
adecuado | suitable; appropriate; proper | 2
fiable | reliable | 2
romántico | romantic | 1
afilado | sharp | 3
brillante | shiny; bright | 1
repentino | sudden | 2
diminuto | tiny | 2
plano | flat | 2
incapaz | unable; incapable | 2
incómodo | uncomfortable | 1
injusto | unfair | 2
desagradable | unpleasant | 2
usado | used; second-hand | 1
valioso | valuable | 2
leal | loyal | 2
grosero | rude | 2
egoísta | selfish | 2
torpe | clumsy | 2
inútil | useless | 1
redondo | round | 2
fino | fine; thin | 2
ruidoso | noisy | 2
disponible | available | 2
común | common | 1
encantador | charming | 2
atractivo | attractive | 1
leve | slight; minor | 2
estricto | strict | 1
curioso | curious | 1
capaz | able; capable | 2
animado | lively; in good spirits | 2
reciente | recent | 1
`);

  b('B1', 'Verbs', `
admirar | to admire | 1
admitir | to admit | 1
aconsejar | to advise | 2
permitirse | to afford | 3
disculparse | to apologize | 2
cometer | to commit (a crime, mistake) | 2
confirmar | to confirm | 1
convencer | to convince; to persuade | 2
dudar | to doubt | 2
animar | to encourage; to cheer up | 2
escapar | to escape | 1 | escaparse
enfrentarse | to face; to confront | 2
darse prisa | to hurry | 2 | apurarse
ignorar | to ignore; not to know | 1
fingir | to pretend | 2
faltar | to be missing; to lack | 2
el límite | limit | 1
señalar | to point at; to point out | 2
predecir | to predict | 1
apretar | to press; to squeeze | 2
rechazar | to reject; to turn down | 2
ordenar | to sort; to tidy; to order | 2
pegar | to stick; to hit | 2
sufrir | to suffer | 1
sobrevivir | to survive | 1
avisar | to warn; to let know | 2
preguntarse | to wonder | 2
esconder | to hide | 2
desaparecer | to disappear | 1
aparecer | to appear | 1
evitar | to avoid | 2
aumentar | to increase | 1
reducir | to reduce | 1
desarrollar | to develop | 2
proteger | to protect | 1
destruir | to destroy | 1
reparar | to repair | 1
depender | to depend | 1
merecer | to deserve | 2
el valor | value; courage | 1
confiar | to trust | 2
cubrir | to cover | 2
atar | to tie | 2
empujar | to push | 2
el empujón | push; shove | 3
tirar de | to pull | 2
caerse | to fall over | 2
perseguir | to chase | 2
huir | to flee; to run away | 2
alcanzar | to reach | 2
acercarse | to approach; to come closer | 2
callarse | to be quiet; to shut up | 2
insistir | to insist | 1
sugerir | to suggest | 2
negar | to deny | 2
reconocer | to recognise; to admit | 2
fijarse | to notice; to pay attention | 2
suponer | to suppose | 2
adivinar | to guess | 2
describir | to describe | 1
expresar | to express | 1
prometer | to promise | 2
la promesa | promise | 2
mantener | to maintain; to keep | 2
cancelar | to cancel | 1
dejar de | to stop (doing) | 2
apoyar | to support; to lean | 2
apostar | to bet | 2
el chiste | joke (told) | 2
dormirse | to fall asleep | 2
`);

  b('B1', 'Adverbs', `
hacia atrás | backwards | 2
actualmente | currently; nowadays | 2
para siempre | forever | 2
con frecuencia | frequently | 2
apenas | hardly; barely | 3
de hecho | in fact; indeed | 2
principalmente | mainly | 1
mientras tanto | meanwhile | 2
al aire libre | outdoors; in the open air | 2
especialmente | especially; particularly | 1
rara vez | rarely | 2
en serio | seriously | 2
ligeramente | slightly | 2
por todas partes | everywhere; all over | 2
a tiempo | on time; in time | 2
enseguida | right away | 2
afortunadamente | fortunately | 1
desafortunadamente | unfortunately | 1 | lamentablemente
en realidad | actually; in reality | 2
de vez en cuando | from time to time | 2
cada vez más | more and more | 2
en voz alta | aloud; out loud | 2
de memoria | by heart | 2
en directo | live (broadcast) | 2
`);

  b('B1', 'Time', `
la década | decade | 1
la época | era; time (period) | 2
el aniversario | anniversary | 1
la madrugada | early morning; small hours | 3
el presente | present (time) | 1
pasado mañana | the day after tomorrow | 2
el rato | while (short time) | 2
diario | daily; diary | 2
semanal | weekly | 2
mensual | monthly | 2
anual | annual; yearly | 2
la duración | duration; length | 1
`);

  b('B1', 'Quantities', `
el montón | pile; heap; lots | 2
el doble | double | 1
la docena | dozen | 2
la minoría | minority | 1
la capa | layer; cape | 2
la fila | row; line | 2
el conjunto | set; group | 2
la gama | range | 2
abundante | plentiful; abundant | 1
la unidad | unit; unity | 1
la profundidad | depth | 2
el volumen | volume | 1
`);

  b('B1', 'Conjunctions', `
a menos que | unless | 3
siempre que | whenever; as long as | 2
en cuanto | as soon as | 2
es decir | that is to say | 2
a pesar de que | even though | 3
como si | as if | 2
`);

  b('B1', 'Prepositions', `
a pesar de | despite | 3
a diferencia de | unlike | 3
a lo largo de | throughout; along | 3
alrededor de | around | 2
frente a | facing; opposite | 2
a través de | through; across | 2
gracias a | thanks to | 2
además de | as well as; besides | 2
`);

  b('B1', 'Phrases', `
tener éxito | to succeed | 2
tener suerte | to be lucky | 2
tener ganas de | to feel like | 2
valer la pena | to be worth it | 2
dar igual | to not matter | 2
cuidado | careful; watch out | 1
que te mejores | get well soon | 3
lo que sea | whatever | 2
por si acaso | just in case | 3
sin duda | without a doubt | 2
ponerse en contacto | to get in touch | 2
hacer falta | to be needed | 2
llevarse bien | to get on well | 2
en mi opinión | in my opinion | 1
por cierto | by the way | 2
menos mal | thank goodness | 2
estar a punto de | to be about to | 3
acabar de | to have just (done) | 2
`);

  b('B2', 'Numbers', `
el billón | trillion (a million million) | 3
la cifra | figure (number); digit | 2
`);

  b('B2', 'Time', `
la frecuencia | frequency | 1
la rutina | routine | 1
la prisa | hurry; rush | 2
la fase | phase; stage | 1
el plazo | deadline; time limit | 2
`);

  b('B2', 'People', `
el extraterrestre | alien (from space) | 2
el socio | member (club); business partner | 2 | socia
el genio | genius; temper | 2
el rasgo | trait; feature (face) | 2
la sabiduría | wisdom | 3
el ser humano | human being | 2
la debilidad | weakness | 2
`);

  b('B2', 'Family', `
el antepasado | ancestor | 3 | antepasada
la herencia | inheritance; heritage | 2
heredar | to inherit | 2
el hogar | home; household | 2
`);

  b('B2', 'Feelings', `
la ira | rage; anger | 2
la ansiedad | anxiety | 1
el consuelo | comfort; consolation | 2
el grito | scream; shout; cry | 2
el deseo | desire; wish | 2
la decepción | disappointment | 2
la expectativa | expectation | 2
la bondad | goodness; kindness | 2
el humor | humour; mood | 1
la ilusión | excitement; hope; illusion | 2
la pesadilla | nightmare | 2
la paciencia | patience | 1
la lástima | pity; shame (what a pity) | 2
el arrepentimiento | regret | 3
el alivio | relief | 2
el susto | fright; scare | 2
el alma | soul | 2
la compasión | sympathy; compassion | 2
la lágrima | tear (crying) | 2
la incertidumbre | uncertainty | 3
el orgullo | pride | 2
ansioso | anxious; eager | 1
deprimido | depressed | 1
desesperado | desperate | 1
impresionado | impressed | 1
aliviado | relieved | 2
conmocionado | shocked | 3
convencido | convinced | 1
apasionado | passionate | 2
afortunado | fortunate; lucky | 2
aterrorizar | to terrify | 2
decepcionar | to disappoint | 2
desanimar | to discourage | 2
consolar | to comfort; to console | 2
arrepentirse | to regret; to repent | 3
lamentar | to be sorry about; to regret | 2
gritar | to scream; to shout | 2
susurrar | to whisper | 2
atreverse | to dare | 2
`);

  b('B2', 'Body', `
el gen | gene | 2
el gesto | gesture | 2
el oído | hearing; inner ear | 2
el talón | heel | 2
la cadera | hip | 2
la articulación | joint (body) | 3
el nervio | nerve | 1
el cráneo | skull | 2
el tejido | tissue (body); fabric | 2
tragar | to swallow | 2
rascarse | to scratch (an itch) | 2
estirar | to stretch | 2
`);

  b('B2', 'Health', `
el remedio | remedy; cure | 2
la discapacidad | disability | 2
el trastorno | disorder (medical) | 3
la obesidad | obesity | 1
la recuperación | recovery | 2
el cirujano | surgeon | 2 | cirujana
la cirugía | surgery (operation) | 2
la terapia | therapy | 1
el terapeuta | therapist | 2
el psicólogo | psychologist | 2 | psicóloga
el bienestar | well-being; welfare | 2
la quemadura | burn (injury) | 2
el arañazo | scratch (wound) | 3
el derrame cerebral | stroke (medical) | 3
el daño | harm; damage | 2
la sanidad | healthcare; public health | 2
la enfermería | nursing; infirmary | 2
la consulta | consultation; doctor's surgery | 2
el golpe | blow; knock; hit | 2
discapacitado | disabled | 2
inconsciente | unconscious | 1
aliviar | to relieve; to ease | 2
`);

  b('B2', 'Clothes', `
la insignia | badge | 2
el maquillaje | make-up | 2
la seda | silk | 2
a juego | matching | 2
`);

  b('B2', 'Food', `
los lácteos | dairy products | 2
el trigo | wheat | 2
el grano | grain; spot (skin) | 2
la masa | dough; mass | 1
`);

  b('B2', 'Eating', `
la ración | portion; serving | 2
derramar | to spill | 2
`);

  b('B2', 'Home', `
el ladrillo | brick | 2
la comodidad | convenience; comfort | 2
el hormigón | concrete (material) | 3
la grieta | crack | 3
los cimientos | foundations (building) | 3
el mango | handle (of a tool); mango | 2
el asa | handle (of a cup, bag) | 3
la vivienda | housing; dwelling | 2
la iluminación | lighting | 1
la hipoteca | mortgage | 3
el interruptor | switch (light) | 3
el pañuelo de papel | tissue (paper) | 2
el alambre | wire | 3
la escalera de mano | ladder | 2
el acero | steel | 2
barrer | to sweep | 2
envolver | to wrap | 2
frotar | to rub | 2
`);

  b('B2', 'City', `
la urbanización | housing estate | 3
las instalaciones | facilities | 2
el alcalde | mayor | 2 | alcaldesa
la mezquita | mosque | 3
el desfile | parade; fashion show | 2
el refugio | shelter; refuge | 2
el local | premises; venue | 2
la flecha | arrow | 2
cercano | close; nearby (adjective) | 2
`);

  b('B2', 'Shopping', `
la subasta | auction | 3
la cesta | basket | 2
el mostrador | counter (shop) | 2
el comerciante | dealer; shopkeeper | 2
la entrega | delivery; handing in | 2
la cuota | fee; subscription | 2
el préstamo | loan | 2
el ahorro | saving | 2
las existencias | stock (goods) | 3
la transferencia | transfer (bank) | 1
los comestibles | groceries | 3
asequible | affordable | 3
adquirir | to acquire; to purchase | 2
financiar | to finance; to fund | 1
`);

  b('B2', 'Transport', `
el choque | crash; collision | 2
la tarifa | fare; rate | 2
el carril | lane (road) | 2
la carga | load; burden | 2
`);

  b('B2', 'Travel', `
la cabaña | cabin; hut | 2
la tripulación | crew | 3
la cubierta | deck (ship); cover | 2
el aterrizaje | landing (plane) | 3
el pasaje | passage; ticket (plane, boat) | 2
el complejo turístico | resort | 2
la escala | stopover; scale | 1
`);

  b('B2', 'Weather', `
la sequía | drought | 3
el calentamiento global | global warming | 2
pronosticar | to forecast | 3
`);

  b('B2', 'Nature', `
el ramo | bunch (of flowers); bouquet | 2
el arbusto | bush; shrub | 3
el acantilado | cliff | 3
la cosecha | crop; harvest | 2
la corriente | current (water, electric) | 2
la oscuridad | darkness | 2
la finca | estate; farm; property | 2
el invernadero | greenhouse | 3
el oxígeno | oxygen | 1
el fenómeno | phenomenon | 1
la orilla | shore; bank (river) | 2
el vapor | steam | 2
el arroyo | stream; brook | 3
la emisión | emission; broadcast | 2
sostenible | sustainable | 2
empinado | steep | 3
poco profundo | shallow | 2
cavar | to dig | 2
flotar | to float | 1
derretirse | to melt | 3
evolucionar | to evolve | 1
`);

  b('B2', 'Animals', `
el murciélago | bat (animal) | 3
el bicho | bug; creepy-crawly | 2
la criatura | creature | 2
la rata | rat | 2
la fauna | wildlife; fauna | 2
el gusano | worm | 2
`);

  b('B2', 'School', `
el ángulo | angle | 1
la evaluación | assessment; evaluation | 1
el plan de estudios | curriculum | 2
el borrador | draft; board eraser | 2
el cálculo | calculation; estimate | 2
la filosofía | philosophy | 1
la psicología | psychology | 1
la tinta | ink | 2
el esquema | outline; diagram | 2
el cuestionario | questionnaire | 1
la inscripción | registration; enrolment | 2
la beca | scholarship; grant | 2
el libro de texto | textbook | 2
el ensayo | essay; rehearsal; trial | 2
el rotulador | marker (pen) | 3
la revisión | revision; review; check-up | 1
el título | title; degree | 1
obligatorio | compulsory | 1
lógico | logical | 1
calificar | to grade; to mark | 2
inscribirse | to register; to enrol | 2
aclarar | to clarify | 2
resumir | to sum up; to summarise | 2
redactar | to draft; to write up | 3
deducir | to deduce; to infer | 2
`);

  b('B2', 'Work', `
el enfoque | approach (method); focus | 2
el presupuesto | budget; estimate (quote) | 2
el oficinista | office worker; clerk | 2
el asesor | consultant; adviser | 2 | asesora
la demanda | demand; lawsuit | 1
el emprendedor | entrepreneur | 2 | emprendedora
el ejecutivo | executive | 1 | ejecutiva
los comentarios | feedback; comments | 2
las finanzas | finance; finances | 1
el fundador | founder | 1 | fundadora
el fondo | fund; bottom; background | 2
la financiación | funding | 2
la ganancia | gain; profit | 2
la pauta | guideline | 3
la sede | headquarters | 2
los ingresos | income; earnings | 2
la inversión | investment | 2
el inversor | investor | 2 | inversora
el periodismo | journalism | 1
la mano de obra | labour; workforce | 3
el liderazgo | leadership | 2
el permiso | leave; permission; permit | 2
el logotipo | logo | 1
la fabricación | manufacturing | 2
el funcionario | civil servant; official | 2 | funcionaria
la pensión | pension; guesthouse | 1
las prácticas | work placement; internship | 2
el ascenso | promotion (job); rise | 2
la propuesta | proposal | 2
la publicidad | advertising; publicity | 2
la contratación | hiring; recruitment | 2
el requisito | requirement | 2
la jubilación | retirement | 2
la firma | signature; firm | 2
el patrocinador | sponsor | 2 | patrocinadora
el salario | wage; salary | 1
la plantilla | staff; workforce; template | 2
el lugar de trabajo | workplace | 2
el taller | workshop; repair garage | 2
el contable | accountant | 2
el puesto de trabajo | job; position | 2
empresarial | corporate; business | 2
a tiempo parcial | part-time | 2
a tiempo completo | full-time | 2
dimitir | to resign | 3
negociar | to negotiate | 1
fabricar | to manufacture; to make | 1
fundar | to found | 2
patrocinar | to sponsor | 2
archivar | to file; to archive | 2
emprender | to undertake; to start (a business) | 2
`);

  b('B2', 'Hobbies', `
la obra de arte | work of art; artwork | 2
el globo | balloon; globe | 2
la apuesta | bet | 2
el reparto | cast (film); delivery | 2
el campeonato | championship | 1
el coro | choir | 2
el coleccionista | collector | 1
el compositor | composer | 1 | compositora
el concurso | contest; competition; quiz show | 2
la artesanía | crafts; handicraft | 3
la creatividad | creativity | 1
la derrota | defeat | 2
el bolo | gig (concert) | 3
la liga | league | 1
la leyenda | legend; caption | 1
la lotería | lottery | 1
el monstruo | monster | 2
el adversario | opponent | 2 | adversaria
la orquesta | orchestra | 2
el penalti | penalty (football) | 2
el rompecabezas | puzzle; jigsaw | 3
el árbitro | referee | 2 | árbitra
el tobogán | slide (playground) | 3
la trampa | trap; trick; cheating | 2
el tesoro | treasure | 2
la melodía | tune; melody | 1
el mito | myth | 1
la trama | plot (story) | 3
deportivo | sporting; sports | 1
entretenido | entertaining; enjoyable | 2
componer | to compose | 2
bucear | to dive (underwater) | 2
derrotar | to defeat | 2 | vencer
`);

  b('B2', 'Technology', `
el archivo adjunto | attachment (email) | 2
la cobertura | coverage; signal (phone) | 2
la base de datos | database | 2
el disco | disc; record | 1
los gráficos | graphics | 1
el lanzamiento | launch; throw | 2
la lente | lens | 2
la programación | programming; scheduling | 1
la búsqueda | search; pursuit | 2
el cohete | rocket | 2
el avance | advance; breakthrough | 2
innovador | innovative | 1
instantáneo | instant; instantaneous | 1
emitir | to broadcast; to emit | 2
programar | to schedule; to program | 1
`);

  b('B2', 'Society', `
la agencia | agency | 1
la asistencia | assistance; attendance | 1
la suposición | assumption | 2
el intento | attempt | 2
la conciencia | awareness; conscience | 2
el prejuicio | prejudice; bias | 2
el bombardeo | bombing | 2
el vínculo | bond; link | 2
el impulso | boost; impulse | 2
la bala | bullet | 2
la capacidad | capacity; ability | 1
la celda | cell (prison) | 2
la certeza | certainty | 2
la colonia | colony; cologne | 1
el comandante | commander | 1
el compromiso | commitment; engagement | 2
la conducta | conduct; behaviour | 2
el consumo | consumption | 2
la polémica | controversy | 2
la crítica | criticism; review | 1
la defensa | defence | 1
la manifestación | demonstration (protest) | 2
el desacuerdo | disagreement | 2
la diversidad | diversity | 1
el imperio | empire | 2
el encuentro | encounter; meeting | 2
la ética | ethics | 1
el alcance | extent; reach; scope | 3
la fe | faith | 2
la fama | fame | 1
el hallazgo | finding; discovery | 3
la banda | gang; band | 2
el género | gender; genre; kind | 2
el gobernador | governor | 1 | gobernadora
la audiencia | hearing (court); audience | 2
el infierno | hell | 2
el indicio | sign; indication; clue | 3
el juicio | trial; judgement | 2
el jurado | jury; panel of judges | 2
los medios | means; media | 2
el ejército | army; military | 2
el movimiento | movement; motion | 1
la necesidad | need; necessity | 1
la norma | rule; norm | 1
el delito | crime; offence | 2
el delincuente | criminal; offender | 2
la pena | penalty; sorrow | 2
el manifestante | protester | 2
el reconocimiento | recognition | 2
el refugiado | refugee | 2 | refugiada
el reglamento | regulations; rules | 2
el comentario | comment; remark | 1
el rescate | rescue; ransom | 2
la recompensa | reward | 2
el tiroteo | shooting | 3
la escasez | shortage | 3
el disparo | shot (gun) | 2
el esclavo | slave | 2 | esclava
el portavoz | spokesperson | 3
la postura | stance; posture | 2
la supervivencia | survival | 2
el superviviente | survivor | 2
el sospechoso | suspect | 2 | sospechosa
la amenaza | threat | 2
las tropas | troops | 2
el punto de vista | point of view; viewpoint | 2
la votación | voting; vote | 2
la riqueza | wealth | 2
el testigo | witness | 2
el asunto | matter; affair; issue | 2
la disculpa | apology | 2
la aprobación | approval | 1
conservador | conservative | 1
progresista | progressive | 2
polémico | controversial | 2
armado | armed | 1
ético | ethical | 1
sagrado | holy; sacred | 2
sin hogar | homeless | 2
generalizado | widespread | 2
gobernar | to govern | 1
acusar | to accuse | 1
condenar | to sentence; to condemn | 2
invadir | to invade | 1
rescatar | to rescue | 2
encarcelar | to imprison; to jail | 3
atracar | to rob (a bank, shop); to dock | 3
`);

  b('B2', 'Adjectives', `
exacto | accurate; exact | 1
preciso | precise; accurate | 2
apropiado | appropriate | 1
agresivo | aggressive | 1
asombroso | astonishing; amazing | 2
equilibrado | balanced | 2
beneficioso | beneficial | 1
doblado | bent; folded | 2
ciego | blind | 2
atrevido | bold; daring | 2
breve | brief | 1
amplio | broad; wide; spacious | 2
desafiante | challenging; defiant | 2
colorido | colourful | 1
completo | comprehensive; complete; full | 1
concreto | specific; concrete | 1
coherente | consistent; coherent | 2
convincente | convincing | 1
mortal | deadly; fatal; mortal | 1
intencionado | deliberate; intentional | 3
deprimente | depressing | 2
detallado | detailed | 1
lejano | distant; far-off | 2
distinto | distinct; different | 1
anciano | elderly; old (person) | 2
entero | entire; whole | 2
malvado | evil; wicked | 2
extenso | extensive; vast | 1
plegable | folding | 3
posterior | subsequent; later; rear | 2
previo | prior; previous | 1
dorado | golden | 2
precioso | gorgeous; beautiful; precious | 1
grandioso | grand; magnificent | 2
dañino | harmful | 2
oculto | hidden | 2
hueco | hollow | 2
aislado | isolated | 2
a largo plazo | long-term | 2
a corto plazo | short-term | 2
masivo | massive; mass | 1
inmenso | vast; immense | 1
máximo | maximum | 1
mínimo | minimum; minimal | 1
menor | minor; smaller; younger | 2
mixto | mixed | 2
conmovedor | moving (emotionally) | 3
desnudo | naked | 2
en curso | ongoing | 2
destacado | outstanding; prominent | 2
temporal | temporary | 2
puntiagudo | pointed; sharp | 3
predecible | predictable | 1
prometedor | promising | 2
psicológico | psychological | 1
puro | pure | 1
aleatorio | random | 2
arriesgado | risky | 2
impactante | shocking | 2
sofisticado | sophisticated | 1
de repuesto | spare | 2
pegajoso | sticky | 3
rígido | stiff; rigid | 1
comprensivo | understanding; sympathetic | 2
minucioso | thorough; meticulous | 3
definitivo | final; ultimate; definitive | 2
inesperado | unexpected | 2
desafortunado | unfortunate | 2
dispuesto | willing; ready | 2
sabio | wise | 2
`);

  b('B2', 'Verbs', `
alojar | to accommodate; to put up | 2
acompañar | to accompany; to go with | 1
lograr | to achieve; to manage to | 2
adaptarse | to adapt; to adjust | 1
ajustar | to adjust; to fit | 2
prever | to foresee; to anticipate | 3
atraer | to attract; to appeal to | 2
surgir | to arise; to emerge | 2
evaluar | to assess; to evaluate | 2
asignar | to assign | 2
asegurar | to ensure; to assure | 2
soportar | to bear; to stand | 2
rogar | to beg; to plead | 3
culpar | to blame | 2
impulsar | to boost; to drive (forward) | 2
clasificar | to classify; to sort | 1
derrumbarse | to collapse | 3
mandar | to order; to command; to send | 2
realizar | to carry out; to conduct | 2
transmitir | to convey; to transmit | 2
afrontar | to cope with; to face | 2
criticar | to criticise | 1
debatir | to debate | 1
disminuir | to decrease; to decline | 2
retrasar | to delay; to postpone | 2
exigir | to demand | 2
marcharse | to leave; to depart | 2
desear | to wish; to desire | 2
dedicar | to devote; to dedicate | 1
exponer | to display; to exhibit; to expose | 2
distraer | to distract | 2
repartir | to share out; to deliver | 2
dividir | to divide | 1
partir | to split; to set off | 2
arrastrar | to drag | 2
abrazar | to hug; to embrace | 2
destacar | to emphasise; to stand out | 2
garantizar | to guarantee; to ensure | 2
establecer | to establish | 1
superar | to exceed; to overcome | 2
excluir | to exclude | 1
disculpar | to excuse; to forgive | 2
ampliar | to extend; to expand | 2
cumplir | to fulfil; to carry out | 2
obtener | to obtain; to get | 2
agarrar | to grasp; to grab | 2
conceder | to grant; to award | 2
manejar | to handle; to manage | 2
dañar | to harm; to damage | 2
acoger | to host; to take in | 2
ilustrar | to illustrate | 1
aplicar | to apply; to implement | 2
implicar | to imply; to involve | 1
imponer | to impose | 2
impresionar | to impress | 1
introducir | to insert; to introduce | 2
aislar | to isolate | 2
justificar | to justify | 1
apoyarse | to lean (on) | 2
modificar | to modify | 1
vigilar | to monitor; to watch over | 2
multiplicar | to multiply | 1
obedecer | to obey | 2
oponerse | to object; to oppose | 2
ocupar | to occupy; to take up | 1
ofender | to offend | 1
percibir | to perceive | 2
poseer | to possess; to own | 2
elogiar | to praise | 2
conservar | to preserve; to keep | 2
avanzar | to advance; to progress | 2
recuperar | to get back; to recover | 2
reforzar | to reinforce; to strengthen | 2
resolver | to solve; to resolve | 2
restaurar | to restore | 1
restringir | to restrict | 2
retener | to retain; to hold back | 2
revelar | to reveal | 1
premiar | to reward; to award a prize | 2
arruinar | to ruin | 1
apresurarse | to rush; to hurry | 3
satisfacer | to satisfy | 2
seleccionar | to select | 1
resbalar | to slip | 2
deslizarse | to slide; to glide | 3
especificar | to specify | 1
especular | to speculate | 1
estropear | to spoil; to break (a machine) | 2
notar | to spot; to notice | 2
estimular | to stimulate | 1
fortalecer | to strengthen | 2
golpear | to hit; to strike | 2
rodear | to surround | 2
sospechar | to suspect | 2
jurar | to swear (an oath) | 2
abordar | to tackle; to address (an issue) | 2
rasgar | to tear; to rip | 2
rastrear | to trace; to track | 3
trasladar | to transfer; to move | 2
atrapar | to trap; to catch | 2
provocar | to cause; to trigger | 2
tropezar | to trip; to stumble | 2
someterse | to undergo; to submit (to) | 3
unir | to unite; to join | 2
valorar | to value; to appreciate | 2
variar | to vary | 1
deambular | to wander | 3
retirar | to withdraw; to remove | 2
presenciar | to witness | 2
combatir | to combat; to fight | 1
desafiar | to challenge; to defy | 2
favorecer | to favour | 2
liberar | to free; to release | 2
plantear | to raise (an issue); to pose | 2
proyectar | to project; to plan | 1
reconstruir | to rebuild | 1
refugiarse | to take shelter | 2
pisar | to step on | 2
etiquetar | to label; to tag | 2
tratar | to treat; to try | 2
`);

  b('B2', 'Adverbs', `
sin querer | accidentally; by mistake | 2
al parecer | apparently | 2
aparte | aside; apart | 2
básicamente | basically | 1
por consiguiente | consequently; therefore | 3
constantemente | constantly | 1
profundamente | deeply | 2
a propósito | on purpose; by the way | 2
en otro sitio | elsewhere | 2
por completo | entirely; completely | 2
hacia abajo | downwards | 2
hacia arriba | upwards | 2
a fondo | thoroughly | 2
anteriormente | formerly; previously | 2
plenamente | fully | 2
poco a poco | gradually; little by little | 2
por lo tanto | therefore; hence | 2
al principio | initially; at first | 2
al instante | instantly | 2
en gran parte | largely | 2
últimamente | lately | 2
literalmente | literally | 1
no obstante | nevertheless; however | 3
hoy en día | nowadays | 2
de lo contrario | otherwise | 3
en general | overall; in general | 1
en parte | partly | 2
precisamente | precisely | 1
relativamente | relatively | 1
aproximadamente | roughly; approximately | 1
de alguna manera | somehow | 2
algún día | someday; one day | 2
gravemente | severely; seriously | 2
en breve | shortly; soon | 2
terriblemente | terribly | 1
verdaderamente | truly | 2
en definitiva | ultimately; in short | 3
recién | newly; just | 2
en total | altogether; in total | 2
de la noche a la mañana | overnight | 3
abiertamente | openly | 1
automáticamente | automatically | 1
`);

  b('B2', 'Prepositions', `
junto a | alongside; next to | 2
más allá de | beyond | 2
en cuanto a | regarding; as for | 2
`);

  b('B2', 'Conjunctions', `
mientras que | whereas; while | 2
dondequiera que | wherever | 3
`);

  b('B2', 'Quantities', `
la pulgada | inch | 3
la tonelada | tonne; ton | 2
la medida | measurement; measure | 2
`);
  // the words the sentences, talks and stories had and the game did not teach (the owner: every word seen can be met)
  b('B1', 'Feelings', `
la sonrisa | smile | 2
sorprendido | surprised | 2
la memoria | memory | 1
`);
  b('B1', 'Verbs', `
sorprender | to surprise | 2
caber | to fit (inside) | 3
dirigir | to direct; to manage | 2
resultar | to turn out | 3
`);
  b('B1', 'Home', `
el ático | attic; penthouse | 3
el interior | interior; inside | 2
`);
  b('B1', 'Adverbs', `
ni siquiera | not even | 3
`);
  b('B1', 'Nature', `
la selva | jungle | 2
el cambio climático | climate change | 2
`);
  b('B1', 'Hobbies', `
la pieza | piece (of a set) | 2
la patada | kick | 3
`);
  b('B1', 'School', `
la charla | talk; chat | 2
`);
  b('B1', 'Technology', `
los datos | data | 2
el micrófono | microphone | 2
el contacto | contact | 1
`);
  b('B1', 'Society', `
el discurso | speech (talk) | 3
`);
  b('B1', 'Travel', `
la distancia | distance | 1
`);
  b('B1', 'Shopping', `
el crédito | credit | 1
`);
  b('B2', 'Feelings', `
el sentido | sense | 2
`);
  b('B2', 'Verbs', `
tratarse de | to be about | 3
`);
  b('B2', 'Adjectives', `
sólido | solid | 2
humano | human | 1
turístico | tourist (for tourists) | 2
`);
  b('B2', 'Animals', `
el dragón | dragon | 2
`);
  b('B2', 'Society', `
la realidad | reality | 2
el reino | kingdom | 2
`);
  b('B2', 'School', `
la física | physics | 1
`);

  // A word that looks like its English meaning (hospital, ambulancia, millón, la estación) is an easy one,
  // whatever its textbook level: it is guessed at sight. Compared with its own meaning, so false friends do not count.
  (function () {
    const plain = function (s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\(.*?\)/g, '').trim(); };
    const same = function (s) { return s.replace(/ph/g, 'f').replace(/qu/g, 'k').replace(/c/g, 'k').replace(/z/g, 's').replace(/y/g, 'i').replace(/v/g, 'b').replace(/(.)\1/g, '$1'); };
    const es = function (s) { return same(plain(s).replace(/cion(es)?$/, 'tion').replace(/dad$/, 'ty').replace(/mente$/, 'ly').replace(/oso$/, 'ous').replace(/ico$/, 'ic').replace(/ia$/, 'y').replace(/(ar|er|ir)(se)?$/, '')).replace(/[oae]$/, ''); };
    const en = function (s) { return same(plain(s).replace(/^to /, '').replace(/^(the|a|an) /, '')).replace(/e$/, ''); };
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
    const not = { 'sitio': 1, 'este': 1, 'oeste': 1, 'tocar': 1, 'durante': 1, 'ligero': 1, 'seguro': 1, 'salado': 1, 'lentejas': 1, 'barba': 1, 'copa': 1 };   // alike by chance only
    list.forEach(function (w) {
      if (w.diff <= 1 || not[w.de]) return;
      const a = es(w.de);
      if (a.length < 3) return;
      const near = w.en.some(function (m) {
        const b = en(m);
        if (b.indexOf(' ') >= 0 && a.indexOf(' ') < 0) return false;
        return ed(a, b) / Math.max(a.length, b.length) <= 0.42;
      });
      if (near) { w.diff = 1; w.alike = true; }
    });
  })();

  root.WORDS_ES = list;
  if (typeof module !== 'undefined' && module.exports) module.exports = list;
})(typeof self !== 'undefined' ? self : this);
