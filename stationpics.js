// KeyWord: what each station of the path looks like (the owner: a station looks like its topic). Station id → three of the
// game's own drawings: the first is its picture on the map, all three are lit in the station hall's windows behind the train.
// (b.._, c.._, d.._: a scene, pics/; the rest: a single picture, pics/s/.) A station not here, or a course with no path: the
// drawings of the ride's own words (rides.js hallPics). Checked by eye; test.js: every station has three, every file is there.
(function (root) {
  const P = {
    'hello': 'hello l_welcome l_bye', 'i-you-1': 'b42_friends_hug l_person point_at', 'i-you-2': 'b05_three_friends_bye l_group b39_handshake',
    'questions': 'l_question curious l_ask', 'and-but': 'mix b13_apples_bananas l_couple', 'numbers-1': 'l_two l_three b38_ten_eggs', 'numbers-2': 'dozen b38_ten_eggs l_calculate',
    'about-me-1': 'city introduce street', 'about-me-2': 'introduce l_couple b39_handshake', 'family-1': 'family mother father', 'family-2': 'l_grandparents wedding grandfather',
    'friends': 'friend l_get_to_know b05_three_friends_bye', 'can-go-1': 'walk l_search l_wait', 'can-go-2': 'sleep l_receive walk',
    'cafe': 'cafe coffee cake', 'food-1': 'bread egg fish', 'food-2': 'breakfast salad potato', 'fruit': 'c23_fruits vegetables banana', 'restaurant': 'restaurant waiter l_menu',
    'days': 'b29_clock_calendar l_day l_week', 'time-1': 'clock morning night', 'time-2': 'b22_evening_clock l_late l_early', 'months': 'l_season winter l_autumn',
    'often': 'alarm_clock c10_get_up brush_teeth', 'big-numbers': 'l_calculate money pile', 'how-much': 'l_group c15_full_empty basket',
    'home': 'house kitchen garden', 'furniture': 'c26_living_tv bed sofa', 'housework-1': 'c27_laundry shower_v lie_down', 'housework-2': 'c12_repair_bike l_pick_up l_repair_n',
    'open-close-1': 'open open_v closed', 'open-close-2': 'l_start l_finish broken', 'colours': 'l_colour c09_colours_street l_beautiful',
    'clothes': 'clothes shoes c05_clothes_rack', 'shopping-1': 'shop buy bakery', 'shopping-2': 'bank credit_card l_cash', 'body': 'c02_hand eye foot', 'doctor': 'doctor c04_doctor_sick ill',
    'feelings': 'happy tired angry', 'big-small': 'b17_big_small_house tall old', 'good-bad': 'c63_happy_sad heavy excellent', 'weather': 'weather rain sun',
    'directions': 'b40_crossroads left right', 'in-on-1': 'b15_dog_cat box table', 'in-on-2': 'c36_key_door bridge tunnel', 'town-1': 'swimming_pool police_officer elevator', 'town-2': 'b19_city_bus l_room l_forbidden',
    'trains-1': 'train_station train tram', 'trains-2': 'platform l_get_on l_get_off', 'road': 'car bicycle taxi', 'airport': 'airport plane suitcase', 'holiday-1': 'l_holidays sea hotel', 'holiday-2': 'l_sight l_view l_tour',
    'nature': 'tree dog flower', 'free-time': 'football dance l_barbecue', 'going-out': 'cinema party gift', 'school-1': 'school teacher b41_classroom', 'school-2': 'student study l_exam', 'words': 'book write pen',
    'talk': 'l_conversation l_hear l_think', 'work-1': 'l_work_v l_boss c59_office', 'work-2': 'chef farmer police_officer', 'phone': 'phone computer printer', 'media': 'newspaper photo stamp', 'forms-1': 'l_sign l_hand_in paper', 'forms-2': 'c39_hotel_reception l_id_card office',
    'and-but-more': 'neighbour sugar chocolate', 'food-more': 'pizza cheese market', 'restaurant-more': 'plate fork spicy', 'how-much-more': 'living_room door window', 'furniture-more': 'chair lamp l_tidy_up',
    'clothes-more': 't-shirt dress glasses', 'shopping-more': 'supermarket ear tooth', 'doctor-more': 'hospital medicine l_pharmacy', 'feelings-more': 'sad l_nervous l_friendly', 'good-bad-more': 'snow hot cold', 'directions-more': 'park church library',
    'road-more': 'beach bridge boat', 'nature-more': 'forest cat mountain', 'sport-more': 'tennis basketball ball', 'going-out-more': 'theatre concert museum', 'talk-more': 'office l_idea l_workshop', 'phone-more': 'l_message l_e-book c59_office',
    'media-more': 'camera television radio', 'agree-1': 'b39_handshake accept l_conversation', 'agree-2': 'l_idea l_think d39_argue_angry', 'give-share': 'd44_share_sandwich l_swap gift',
    'back-then-1': 'old_fashioned childhood b36_grandparents_birds', 'back-then-2': 'ancient castle photo', 'because': 'l_explain curious rain',
    'some-both-1': 'twin different c15_full_empty', 'some-both-2': 'l_pair l_row pile', 'kitchen': 'd20_sweets_cake ice_cream pot', 'home2': 'l_move_house roof l_unpack', 'sky': 'sky cloud umbrella',
    'health2-1': 'd27_cough_cold l_flu face', 'health2-2': 'towel soap d41_rest_hammock', 'people2-1': 'strong beard curly', 'people2-2': 'l_fashion hat suit', 'feelings2': 'd38_fall_in_love cry l_joke', 'describe2-1': 'l_exciting d87_comfortable l_soft', 'describe2-2': 'd62_narrow_alley narrow d63_dangerous_cliff',
    'traffic-1': 'bicycle d32_traffic_scooter l_tyre', 'traffic-2': 'castle d55_shopping_centre d33_city_map', 'plans-1': 'd49_festival l_invitation d40_hurry_train', 'plans-2': 'succeed l_holidays d58_strong_weak', 'hobbies-1': 'guitar piano camera', 'hobbies-2': 'd37_artist d36_puzzle draw',
    'media2': 'l_parcel magazine l_chat_online', 'talk2-1': 'listen speak l_think', 'talk2-2': 'l_compare l_calculate notebook', 'school-work-1': 'd51_blackboard board l_examine', 'school-work-2': 'd48_interview l_contract l_salary'
  };
  const src = function (f) { return 'pics/' + (/^[bcd]\d\d_/.test(f) ? '' : 's/') + f + '.webp'; };
  const of = function (id) { return P[id] ? P[id].split(' ').map(src) : []; };
  const api = { of: of, ids: Object.keys(P), src: src };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KW_STATION_PICS = api;
})(typeof self !== 'undefined' ? self : this);
