// KeyWord: the picture cards. Each picture with the things that are really in it, in English (checked by eye).
// The list between the <pics> marks is made by tools/pics/make.py; the pictures are pics/<f>.webp.
// KW_PIC_MAP(words) finds, per course, the words whose main English meaning is one of those things.
(function (root) {
  // <pics>
  const KW_PICS = [
    { f: 'b01_family_dinner', tags: ["family", "mother", "father", "child", "boy", "table", "eat", "cat", "window", "chair", "plant", "lamp"] },
    { f: 'b02_rain_dog', tags: ["rain", "umbrella", "dog", "house", "night", "woman", "man", "friend", "tree", "evening"] },
    { f: 'b03_hello_door', tags: ["woman", "hello", "house", "door", "window", "roof"] },
    { f: 'b04_bench_talk', tags: ["man", "woman", "bench", "tree", "talk", "speak", "flower", "cloud", "autumn"] },
    { f: 'b05_three_friends_bye', tags: ["friend", "three", "goodbye", "girl", "boy", "children", "street", "tree"] },
    { f: 'b06_cafe_table', tags: ["coffee", "milk", "glass", "cake", "cup", "table", "chair"] },
    { f: 'b07_water_bread', tags: ["man", "water", "glass", "bread", "drink", "table"] },
    { f: 'b08_cafe_bill_beer', tags: ["beer", "glass", "woman", "man", "waiter", "bill", "table", "chair", "window"] },
    { f: 'b09_station_ticket', tags: ["train", "station", "man", "paper"] },
    { f: 'b10_hotel_street_taxi', tags: ["hotel", "street", "taxi", "car", "woman", "suitcase", "tree", "city"] },
    { f: 'b11_bathroom', tags: ["toilet", "bathroom", "sink", "mirror", "towel", "plant"] },
    { f: 'b12_shop_pay', tags: ["woman", "money", "pay", "shop", "fruit", "bottle", "basket", "seller"] },
    { f: 'b13_apples_bananas', tags: ["apple", "banana", "two", "red", "yellow", "table", "fruit"] },
    { f: 'b14_girl_balloons', tags: ["girl", "balloon", "child", "tree", "park", "dress", "red"] },
    { f: 'b15_dog_cat', tags: ["dog", "cat", "big", "small", "grey", "brown"] },
    { f: 'b16_shop_open', tags: ["shop", "open", "fruit", "vegetables", "man", "bag", "buy", "tree"] },
    { f: 'b17_big_small_house', tags: ["house", "sky", "cloud", "grass", "door", "window", "flower"] },
    { f: 'b18_road_far', tags: ["man", "road", "far", "mountain", "go", "walk", "backpack", "tree"] },
    { f: 'b19_city_bus', tags: ["city", "bus", "street", "bicycle", "building", "tree", "red"] },
    { f: 'b20_farm', tags: ["farm", "cow", "horse", "barn", "fence", "field", "countryside", "grass"] },
    { f: 'b21_night_bed', tags: ["night", "bed", "sleep", "woman", "moon", "star", "window", "lamp"] },
    { f: 'b22_evening_clock', tags: ["evening", "sunset", "sun", "man", "clock", "window", "sofa", "plant"] },
    { f: 'b23_early_sunrise', tags: ["early", "morning", "sun", "man", "coffee", "cup", "kitchen", "window"] },
    { f: 'b24_late_desk', tags: ["late", "night", "woman", "laptop", "lamp", "clock", "moon", "desk", "star", "work"] },
    { f: 'b25_neighbours', tags: ["neighbour", "man", "woman", "old", "house", "garden", "fence", "flower"] },
    { f: 'b26_weather', tags: ["weather", "sun", "cloud", "rainbow", "rain", "house", "tree"] },
    { f: 'b27_phone_sofa', tags: ["woman", "phone", "sofa", "tea", "cup", "laptop", "clock", "lamp", "plant", "talk"] },
    { f: 'b28_market', tags: ["market", "bread", "milk", "cheese", "egg", "man", "woman", "buy", "seller", "bottle"] },
    { f: 'b29_clock_calendar', tags: ["clock", "calendar", "week", "apple", "fruit", "bowl", "kitchen"] },
    { f: 'b30_icecream_park', tags: ["boy", "girl", "ice cream", "eat", "park", "tree", "water", "children"] },
    { f: 'b31_snowman', tags: ["snow", "winter", "children", "snowman", "tree", "hat", "scarf", "cold"] },
    { f: 'b32_night_street_closed', tags: ["night", "street", "shop", "closed", "lamp", "house", "window"] },
    { f: 'b33_taxi_pay', tags: ["taxi", "car", "money", "pay", "man", "driver", "city"] },
    { f: 'b34_big_beer_small_water', tags: ["beer", "glass", "table", "plant"] },
    { f: 'b35_family_train', tags: ["family", "train", "station", "suitcase", "father", "boy", "girl", "walk", "go"] },
    { f: 'b36_grandparents_birds', tags: ["grandmother", "grandfather", "bird", "bench", "tree", "old", "apple"] },
    { f: 'b37_mother_baby', tags: ["mother", "baby", "dog", "woman", "living room", "armchair", "window", "plant"] },
    { f: 'b38_ten_eggs', tags: ["egg", "kitchen", "pot", "soup"] },
    { f: 'b39_handshake', tags: ["man", "woman", "hello", "bicycle", "meet", "door", "wall"] },
    { f: 'b40_crossroads', tags: ["woman", "map", "sign", "road", "tourist", "hat", "mountain"] },
    { f: 'b41_classroom', tags: ["teacher", "school", "class", "students", "board", "desk", "speak", "window", "children"] },
    { f: 'b42_friends_hug', tags: ["friend", "woman", "door", "flower", "bag", "come", "lamp", "house"] },
    { f: 'c01_face', tags: ["face", "eye", "nose", "mouth", "ear", "hair", "tooth", "boy", "head"] },
    { f: 'c02_hand', tags: ["hand", "finger", "ring"] },
    { f: 'c03_feet_beach', tags: ["beach", "sea", "island", "man", "leg", "foot", "sky", "cloud"] },
    { f: 'c04_doctor_sick', tags: ["doctor", "sick", "girl", "bed", "fever", "woman"] },
    { f: 'c05_clothes_rack', tags: ["clothing", "trousers", "shirt", "skirt", "jacket"] },
    { f: 'c06_shoes_shelf', tags: ["shoe", "boot", "cap", "shelf", "plant"] },
    { f: 'c07_coat_hallway', tags: ["man", "coat", "scarf", "sweater", "umbrella", "door"] },
    { f: 'c08_glasses_newspaper', tags: ["glasses", "newspaper", "radio", "armchair", "old", "man", "read"] },
    { f: 'c09_colours_street', tags: ["car", "house", "tree", "cat", "blue", "white", "green", "black", "roof"] },
    { f: 'c10_get_up', tags: ["man", "bed", "clock", "morning", "get up", "window", "pillow"] },
    { f: 'c11_mop_floor', tags: ["man", "clean", "kitchen", "fridge", "stove", "cupboard"] },
    { f: 'c12_repair_bike', tags: ["man", "repair", "bicycle", "garage", "house"] },
    { f: 'c13_lie_grass_book', tags: ["woman", "lie", "book", "read", "grass", "tree", "park"] },
    { f: 'c14_birthday', tags: ["birthday", "cake", "girl", "present", "balloon", "party", "happy"] },
    { f: 'c15_full_empty', tags: ["juice", "glass", "orange"] },
    { f: 'c16_dirty_clean_dog', tags: ["dog", "white", "brown", "bathe", "garden"] },
    { f: 'c17_restaurant', tags: ["restaurant", "waiter", "menu", "plate", "knife", "fork", "spoon", "wine", "glass", "table", "chair"] },
    { f: 'c18_breakfast', tags: ["breakfast", "bread roll", "butter", "juice", "egg", "coffee", "cup", "knife"] },
    { f: 'c19_meat_potatoes', tags: ["meat", "salad", "plate"] },
    { f: 'c20_fish_rice', tags: ["fish", "rice", "lemon", "plate"] },
    { f: 'c21_barbecue', tags: ["barbecue", "sausage", "man", "tree"] },
    { f: 'c22_noodles', tags: ["boy", "noodle", "eat", "bowl", "glass", "water", "child"] },
    { f: 'c23_fruits', tags: ["pear", "orange", "lemon", "strawberry", "fruit"] },
    { f: 'c24_vegetables', tags: ["tomato", "onion", "cucumber", "carrot", "vegetables"] },
    { f: 'c25_kitchen_cook', tags: ["kitchen", "fridge", "stove", "cupboard", "pot", "woman", "cook", "plant"] },
    { f: 'c26_living_tv', tags: ["television", "shelf", "book", "picture", "sofa", "family", "living room", "watch tv", "window", "plant"] },
    { f: 'c27_laundry', tags: ["washing machine", "laundry", "woman", "basket", "clock", "hang", "clothing", "t-shirt", "plant"] },
    { f: 'c28_cinema', tags: ["cinema", "film", "ship", "sea", "man", "woman"] },
    { f: 'c29_football', tags: ["football", "ball", "boy", "girl", "play", "grass", "children"] },
    { f: 'c30_swimming_pool', tags: ["swimming pool", "swim", "children", "boy", "water"] },
    { f: 'c31_dance', tags: ["dance", "man", "woman", "dress", "night", "party", "music"] },
    { f: 'c33_hike', tags: ["hike", "mountain", "forest", "lake", "backpack", "tree", "walk"] },
    { f: 'c34_museum', tags: ["museum", "picture", "flower", "woman", "girl", "child"] },
    { f: 'c35_theater', tags: ["theater", "king", "princess"] },
    { f: 'c36_key_door', tags: ["key", "door", "hand", "plant"] },
    { f: 'c37_stairs_groceries', tags: ["woman", "stairs", "groceries", "bag", "window"] },
    { f: 'c38_balcony', tags: ["balcony", "man", "flower", "chair", "city", "plant", "table"] },
    { f: 'c39_hotel_reception', tags: ["reception", "hotel", "woman", "suitcase", "guest"] },
    { f: 'c40_airport', tags: ["airport", "plane", "suitcase", "luggage", "window", "woman", "man"] },
    { f: 'c41_supermarket', tags: ["supermarket", "man", "fruit", "vegetables", "shelf", "bottle"] },
    { f: 'c42_checkout', tags: ["checkout", "credit card", "customer", "woman", "pay", "vegetables"] },
    { f: 'c43_church_square', tags: ["church", "square", "bird", "house", "sky"] },
    { f: 'c44_police', tags: ["police officer", "police", "car", "city", "man"] },
    { f: 'c45_bakery', tags: ["bakery", "bread", "baker", "man", "woman", "customer"] },
    { f: 'c46_traffic_light', tags: ["traffic light", "car", "street", "woman", "boy", "tree"] },
    { f: 'c47_bridge_river', tags: ["bridge", "river", "boat", "tree", "house"] },
    { f: 'c48_library', tags: ["library", "book", "girl", "lamp", "read", "shelf", "pupil"] },
    { f: 'c49_homework', tags: ["homework", "boy", "pencil", "notebook", "book", "write", "desk", "pupil", "cup"] },
    { f: 'c50_forest_lake', tags: ["forest", "lake", "animal", "tree", "mountain", "water"] },
    { f: 'c51_campfire', tags: ["fire", "tent", "night", "forest", "star", "tree"] },
    { f: 'c52_ship_sea', tags: ["ship", "sea", "bird", "sky", "cloud"] },
    { f: 'c53_tram', tags: ["tram", "city", "street", "tree"] },
    { f: 'c54_truck_highway', tags: ["truck", "highway", "car", "road"] },
    { f: 'c55_windy_kite', tags: ["wind", "kite", "boy", "tree", "scarf"] },
    { f: 'c56_spring_park', tags: ["spring", "tree", "flower", "bird", "woman", "park"] },
    { f: 'c57_hot_summer', tags: ["hot", "summer", "beach", "sun", "sea", "children", "family", "ice cream", "woman"] },
    { f: 'c58_chef_cook', tags: ["cook", "pot", "kitchen", "stove", "man", "vegetables"] },
    { f: 'c59_office', tags: ["office", "computer", "printer", "colleague", "woman", "man", "plant", "work"] },
    { f: 'c60_wedding', tags: ["wedding", "marry", "suit", "dress", "flower", "guest", "man", "woman"] },
    { f: 'c61_camera_photo', tags: ["camera", "photo", "photograph", "castle", "woman", "backpack", "bench", "hill"] },
    { f: 'c62_write_letter', tags: ["write", "old", "woman", "glasses", "lamp", "cup", "desk", "paper"] },
    { f: 'c63_happy_sad', tags: ["sad", "cry", "boy", "girl", "sofa", "car", "children"] },
    { f: 'c64_listen_music', tags: ["listen", "music", "guitar", "phone", "boy", "bed", "teenager"] },
    { f: 'c65_bus_stop_wait', tags: ["bus", "stop", "wait", "sit", "stand", "bench", "man", "old", "street", "tree"] },
    { f: 'c67_jogging', tags: ["jog", "run", "man", "woman", "dog", "river", "park", "tree", "autumn"] },
    { f: 'c68_postman', tags: ["package", "man", "woman", "door", "plant"] },
    { f: 'd01_pigs_farmer', tags: ["pig", "farmer", "farm", "barn", "boy", "grass"] },
    { f: 'd02_concert_band', tags: ["concert", "band", "guitar", "fan", "music"] },
    { f: 'd03_piano', tags: ["piano", "girl", "teacher", "plant", "window", "woman", "music"] },
    { f: 'd04_circus', tags: ["circus", "tent", "clown", "elephant", "children", "tree"] },
    { f: 'd05_zoo', tags: ["zoo", "giraffe", "lion", "animal", "family", "man", "fence", "tree"] },
    { f: 'd06_pack_suitcase', tags: ["pack", "suitcase", "woman", "bed", "lamp", "clothing", "plant"] },
    { f: 'd07_bake_cookies', tags: ["bake", "mother", "daughter", "girl", "woman", "kitchen", "bowl", "cookie"] },
    { f: 'd08_fry_eggs', tags: ["fry", "egg", "pan", "boy", "stove", "toast"] },
    { f: 'd09_cut_vegetables', tags: ["cut", "knife", "cucumber", "pepper", "hand", "vegetables"] },
    { f: 'd10_paint_wall', tags: ["paint", "renovate", "wall", "man", "yellow", "ladder", "sofa"] },
    { f: 'd11_draw_crayons', tags: ["draw", "boy", "paper", "house", "sun", "pencil", "child"] },
    { f: 'd12_construction_site', tags: ["construction site", "build", "worker", "house", "crane", "man"] },
    { f: 'd13_ski', tags: ["ski", "snow", "children", "mountain", "winter", "tree", "hat", "scarf"] },
    { f: 'd14_tennis', tags: ["tennis", "woman", "ball", "sport"] },
    { f: 'd15_basketball', tags: ["basketball", "team", "ball", "boy", "teenager", "sport"] },
    { f: 'd16_volleyball', tags: ["volleyball", "beach", "sea", "ball", "man", "woman", "sport"] },
    { f: 'd17_ride_horse', tags: ["ride", "horse", "woman", "village", "church", "landscape", "road", "field"] },
    { f: 'd18_surf', tags: ["surf", "sea", "man", "wave"] },
    { f: 'd19_pizza_burger', tags: ["pizza", "hamburger", "fries", "glass", "table"] },
    { f: 'd20_sweets_cake', tags: ["layer cake", "cake", "chocolate", "sweets", "strawberry"] },
    { f: 'd21_wash_dishes', tags: ["wash", "man", "sink", "kitchen", "cup"] },
    { f: 'd22_necklace_mirror', tags: ["mirror", "woman", "perfume", "chair"] },
    { f: 'd23_suit_wallet', tags: ["suit", "wallet", "money", "man", "glasses", "tie"] },
    { f: 'd24_thunderstorm', tags: ["thunderstorm", "rain", "night", "house", "cloud", "dark"] },
    { f: 'd25_foggy_road', tags: ["foggy", "fog", "road", "man", "dog", "morning", "tree"] },
    { f: 'd26_wet_dry', tags: ["dog", "cat", "rain", "window", "pillow"] },
    { f: 'd27_cough_cold', tags: ["cough", "have a cold", "sick", "man", "sofa", "cup", "plant"] },
    { f: 'd28_stomach_ache', tags: ["stomach", "doctor", "boy", "sad", "chair", "woman", "pain"] },
    { f: 'd29_pregnant', tags: ["pregnant", "woman", "man", "window", "plant"] },
    { f: 'd31_repair_shop_tyre', tags: ["repair shop", "tyre", "car", "man", "tool"] },
    { f: 'd32_traffic_scooter', tags: ["traffic", "scooter", "bus", "car", "woman", "street"] },
    { f: 'd33_city_map', tags: ["city map", "map", "tourist", "backpack", "man", "house", "church"] },
    { f: 'd34_flea_market', tags: ["flea market", "market", "man", "woman", "house", "tree"] },
    { f: 'd35_castle_landscape', tags: ["castle", "landscape", "hill", "village", "river", "tree", "cloud"] },
    { f: 'd36_puzzle', tags: ["puzzle", "grandfather", "woman", "boy", "family", "picture", "plant"] },
    { f: 'd37_artist', tags: ["artist", "paint", "art", "picture", "flower", "woman", "plant"] },
    { f: 'd38_fall_in_love', tags: ["fall in love", "romantic", "man", "woman", "bench", "tree", "sunset", "rose"] },
    { f: 'd39_argue_angry', tags: ["argue", "angry", "man", "woman", "kitchen", "cat", "table", "clock"] },
    { f: 'd40_hurry_train', tags: ["hurry", "run", "man", "suit", "train", "briefcase"] },
    { f: 'd41_rest_hammock', tags: ["rest", "man", "book", "read", "tree", "lie"] },
    { f: 'd42_move_in', tags: ["move in", "move", "box", "woman", "man", "lamp", "car", "plant", "apartment"] },
    { f: 'd43_wake_up', tags: ["girl", "bed", "window", "morning", "pillow"] },
    { f: 'd44_share_sandwich', tags: ["share", "boy", "hamburger", "apple", "bottle", "mineral water", "children"] },
    { f: 'd45_fall_bike', tags: ["boy", "bicycle", "bike", "park", "tree", "friend"] },
    { f: 'd46_dream', tags: ["dream", "sleep", "girl", "bed", "castle", "moon", "star", "night"] },
    { f: 'd47_scissors_crafts', tags: ["do handicrafts", "scissors", "girl", "crown", "star", "cup", "table"] },
    { f: 'd48_interview', tags: ["interview", "camera", "sports field", "man", "woman", "football"] },
    { f: 'd49_festival', tags: ["festival", "tent", "park", "tree"] },
    { f: 'd50_competition', tags: ["competition", "run", "children", "boy", "girl", "sport", "three"] },
    { f: 'd51_blackboard', tags: ["blackboard", "teacher", "pupil", "children", "sun", "tree", "woman", "class"] },
    { f: 'd52_babysitter', tags: ["babysitter", "children", "boy", "woman", "play", "armchair", "plant"] },
    { f: 'd53_pensioners_ducks', tags: ["pensioner", "old", "grandmother", "grandfather", "duck", "bird", "autumn", "tree", "water", "scarf"] },
    { f: 'd54_cafeteria', tags: ["cafeteria", "table", "chair", "student", "eat", "man", "woman"] },
    { f: 'd55_shopping_centre', tags: ["shopping centre", "shop", "people", "fountain"] },
    { f: 'd56_soap_cosmetics', tags: ["soap", "cream", "cosmetics", "shelf", "cup"] },
    { f: 'd57_chat_blond', tags: ["chat", "blond", "neighbour", "woman", "man", "fence", "cup", "flower", "laugh"] },
    { f: 'd58_strong_weak', tags: ["strong", "sporty", "fit", "man", "plant"] },
    { f: 'd59_famous_red_carpet', tags: ["famous", "woman", "dress", "red", "people"] },
    { f: 'd60_lazy_hardworking', tags: ["lazy", "hard-working", "boy", "girl", "sofa", "phone", "clean", "plant", "teenager"] },
    { f: 'd61_rich_villa', tags: ["rich", "man", "suit", "money", "car", "hat", "modern", "house", "swimming pool"] },
    { f: 'd62_narrow_alley', tags: ["narrow", "street", "house", "bicycle", "woman", "flower", "window"] },
    { f: 'd63_dangerous_cliff', tags: ["river", "mountain", "tree", "fence", "landscape"] },
    { f: 'd64_nervous', tags: ["office", "clock", "man", "woman", "plant", "desk"] },
    { f: 'd65_lock_bike', tags: ["bicycle", "bike", "boy", "house"] },
    { f: 'd66_collect_shells', tags: ["collect", "boy", "girl", "table", "plant", "box"] },
    { f: 'd67_cloudy', tags: ["cloudy", "cloud", "lake", "autumn", "tree", "sky"] },
    { f: 'd68_hail', tags: ["woman", "street", "car", "lamp", "house", "cold"] },
    { f: 'd69_choose_dress', tags: ["choose", "dress", "jeans", "shop", "woman", "girl", "clothing", "mirror"] },
    { f: 'd70_magazine', tags: ["magazine", "fashion", "woman", "armchair", "cat", "laptop", "cup", "glasses", "plant", "read"] },
    { f: 'd71_cellar', tags: ["cellar", "shelf", "bottle", "stairs", "man", "dark", "plant"] },
    { f: 'd72_instruments', tags: ["instrument", "guitar", "violin", "trumpet", "saxophone", "boy", "girl", "plant", "music"] },
    { f: 'd73_scold_window', tags: ["scold", "angry", "mother", "woman", "boy", "ball", "football", "window"] },
    { f: 'd74_deliver_pizza', tags: ["deliver", "bicycle", "bike", "man", "woman", "door", "package", "window"] },
    { f: 'd75_workshop', tags: ["workshop", "man", "chair", "tool", "glasses", "window", "wood"] },
    { f: 'd76_complain_soup', tags: ["waiter", "man", "woman", "soup", "table", "glass"] },
    { f: 'd77_stress_office', tags: ["stress", "stressful", "man", "book", "phone", "desk", "cup", "tie"] },
    { f: 'd78_fear_spider', tags: ["fear", "boy", "spider", "cat"] },
    { f: 'd79_flight', tags: ["flight", "plane", "window", "cloud", "woman", "man", "boy", "juice", "passenger"] },
    { f: 'd80_youth_hostel', tags: ["youth hostel", "bed", "backpack", "boy", "girl", "window", "children"] },
    { f: 'd81_spicy_beans', tags: ["spicy", "bean", "pot", "man", "fire", "pepper", "glass", "water", "clock"] },
    { f: 'd82_give_present', tags: ["give", "present", "grandmother", "old", "woman", "girl", "window"] },
    { f: 'd83_exhibition', tags: ["exhibition", "picture", "poster", "look at", "man", "woman", "flower"] },
    { f: 'd84_modern_sunny', tags: ["modern", "sunny", "sun", "city", "building", "park", "fountain", "tree", "sky"] },
    { f: 'd85_deep_diver', tags: ["deep", "sea", "fish", "turtle", "swim"] },
    { f: 'd86_fat_thin_cats', tags: ["fat", "thin", "cat", "bowl", "round", "orange", "gray"] },
    { f: 'd87_comfortable', tags: ["comfortable", "armchair", "old", "man", "grandfather", "dog", "fire", "cup", "window", "clock"] },
    { f: 'd88_training', tags: ["training", "sports field", "coach", "football", "ball", "children", "boy", "girl"] },
    { f: 'd89_intersection', tags: ["intersection", "taxi", "car", "truck", "bicycle", "traffic", "street", "traffic light"] }
  ];
  // </pics>

  // The single-word pictures (pics/s/<f>.webp): one thing or one doing each. Made by tools/pics/singles.py.
  // <singles>
  const KW_SINGLES = [
    { f: "airport", en: ["airport"], kind: 'thing' },
    { f: "apple", en: ["apple"], kind: 'thing' },
    { f: "artist", en: ["artist", "painter"], kind: 'thing' },
    { f: "baby", en: ["baby"], kind: 'thing' },
    { f: "bag", en: ["bag", "handbag"], kind: 'thing' },
    { f: "balcony", en: ["balcony"], kind: 'thing' },
    { f: "ball", en: ["ball"], kind: 'thing' },
    { f: "banana", en: ["banana"], kind: 'thing' },
    { f: "bank", en: ["bank"], kind: 'thing' },
    { f: "bed", en: ["bed"], kind: 'thing' },
    { f: "bedroom", en: ["bedroom"], kind: 'thing' },
    { f: "beer", en: ["beer"], kind: 'thing', step: 5 },
    { f: "bicycle", en: ["bicycle", "bike"], kind: 'thing' },
    { f: "big", en: ["big", "large"], kind: 'thing', step: 9 },
    { f: "bird", en: ["bird"], kind: 'thing' },
    { f: "black", en: ["black"], kind: 'thing' },
    { f: "blue", en: ["blue"], kind: 'thing' },
    { f: "boat", en: ["boat", "ship"], kind: 'thing' },
    { f: "book", en: ["book"], kind: 'thing' },
    { f: "bottle", en: ["bottle"], kind: 'thing' },
    { f: "boy", en: ["boy"], kind: 'thing' },
    { f: "bread", en: ["bread"], kind: 'thing', step: 2 },
    { f: "breakfast", en: ["breakfast"], kind: 'thing' },
    { f: "bridge", en: ["bridge"], kind: 'thing' },
    { f: "brown", en: ["brown"], kind: 'thing' },
    { f: "bus", en: ["bus"], kind: 'thing' },
    { f: "butter", en: ["butter"], kind: 'thing' },
    { f: "buy", en: ["buy", "to buy", "shopping"], kind: 'action', step: 9 },
    { f: "cake", en: ["cake"], kind: 'thing', step: 5 },
    { f: "car", en: ["car"], kind: 'thing' },
    { f: "carrot", en: ["carrot", "carrots"], kind: 'thing' },
    { f: "cat", en: ["cat"], kind: 'thing' },
    { f: "chair", en: ["chair"], kind: 'thing' },
    { f: "cheese", en: ["cheese"], kind: 'thing' },
    { f: "chef", en: ["cook", "chef"], kind: 'thing' },
    { f: "chicken", en: ["chicken", "hen"], kind: 'thing' },
    { f: "chocolate", en: ["chocolate"], kind: 'thing' },
    { f: "church", en: ["church"], kind: 'thing' },
    { f: "cinema", en: ["cinema", "movie theater", "movie theatre"], kind: 'thing' },
    { f: "city", en: ["city", "town"], kind: 'thing', step: 7 },
    { f: "clock", en: ["clock", "time", "hour", "o'clock"], kind: 'thing', step: 8 },
    { f: "closed", en: ["closed", "shut"], kind: 'thing', step: 9 },
    { f: "cloud", en: ["cloud"], kind: 'thing' },
    { f: "coat", en: ["coat", "jacket"], kind: 'thing' },
    { f: "coffee", en: ["coffee"], kind: 'thing', step: 2 },
    { f: "cold", en: ["cold"], kind: 'thing' },
    { f: "computer", en: ["computer", "laptop"], kind: 'thing' },
    { f: "cook", en: ["cook", "to cook"], kind: 'action' },
    { f: "countryside", en: ["country", "countryside", "land"], kind: 'thing', step: 7 },
    { f: "cow", en: ["cow"], kind: 'thing' },
    { f: "credit_card", en: ["credit card", "bank card"], kind: 'thing' },
    { f: "cry", en: ["cry", "to cry"], kind: 'action' },
    { f: "cucumber", en: ["cucumber"], kind: 'thing' },
    { f: "cup", en: ["cup", "mug"], kind: 'thing' },
    { f: "dance", en: ["dance", "to dance"], kind: 'action' },
    { f: "dark", en: ["dark"], kind: 'thing' },
    { f: "doctor", en: ["doctor"], kind: 'thing' },
    { f: "dog", en: ["dog"], kind: 'thing' },
    { f: "door", en: ["door"], kind: 'thing' },
    { f: "dress", en: ["dress"], kind: 'thing' },
    { f: "drink", en: ["drink", "to drink"], kind: 'action' },
    { f: "drive", en: ["drive", "to drive"], kind: 'action' },
    { f: "driver", en: ["driver"], kind: 'thing' },
    { f: "ear", en: ["ear"], kind: 'thing' },
    { f: "eat", en: ["eat", "to eat"], kind: 'action' },
    { f: "egg", en: ["egg", "eggs"], kind: 'thing' },
    { f: "evening", en: ["evening"], kind: 'thing', step: 8 },
    { f: "eye", en: ["eye"], kind: 'thing' },
    { f: "family", en: ["family"], kind: 'thing' },
    { f: "farmer", en: ["farmer"], kind: 'thing' },
    { f: "fast", en: ["fast", "quick"], kind: 'thing' },
    { f: "father", en: ["father", "dad"], kind: 'thing' },
    { f: "finger", en: ["finger"], kind: 'thing' },
    { f: "fish", en: ["fish"], kind: 'thing' },
    { f: "flower", en: ["flower"], kind: 'thing' },
    { f: "fly", en: ["fly", "to fly"], kind: 'action' },
    { f: "foot", en: ["foot"], kind: 'thing' },
    { f: "football", en: ["football", "soccer"], kind: 'thing' },
    { f: "fork", en: ["fork"], kind: 'thing' },
    { f: "fridge", en: ["fridge", "refrigerator"], kind: 'thing' },
    { f: "friend", en: ["friend"], kind: 'thing' },
    { f: "garden", en: ["garden"], kind: 'thing' },
    { f: "girl", en: ["girl"], kind: 'thing' },
    { f: "glass", en: ["glass"], kind: 'thing', step: 5 },
    { f: "glasses", en: ["glasses", "spectacles", "eyeglasses"], kind: 'thing' },
    { f: "grandfather", en: ["grandfather", "grandpa"], kind: 'thing' },
    { f: "grandmother", en: ["grandmother", "grandma"], kind: 'thing' },
    { f: "gray", en: ["gray", "grey"], kind: 'thing' },
    { f: "green", en: ["green"], kind: 'thing' },
    { f: "hair", en: ["hair"], kind: 'thing' },
    { f: "hand", en: ["hand"], kind: 'thing' },
    { f: "happy", en: ["happy"], kind: 'thing' },
    { f: "hat", en: ["hat"], kind: 'thing' },
    { f: "head", en: ["head"], kind: 'thing' },
    { f: "heart", en: ["heart"], kind: 'thing' },
    { f: "hello", en: ["hello", "hi"], kind: 'thing', step: 1 },
    { f: "horse", en: ["horse"], kind: 'thing' },
    { f: "hospital", en: ["hospital"], kind: 'thing' },
    { f: "hot", en: ["hot"], kind: 'thing' },
    { f: "hotel", en: ["hotel"], kind: 'thing', step: 2 },
    { f: "house", en: ["house", "home"], kind: 'thing' },
    { f: "ice_cream", en: ["ice cream"], kind: 'thing' },
    { f: "juice", en: ["juice", "orange juice"], kind: 'thing', step: 5 },
    { f: "key", en: ["key"], kind: 'thing' },
    { f: "kitchen", en: ["kitchen"], kind: 'thing' },
    { f: "knife", en: ["knife"], kind: 'thing' },
    { f: "lamp", en: ["lamp"], kind: 'thing' },
    { f: "laugh", en: ["laugh", "to laugh"], kind: 'action' },
    { f: "left", en: ["left", "to the left", "on the left"], kind: 'thing', step: 6 },
    { f: "lemon", en: ["lemon"], kind: 'thing' },
    { f: "living_room", en: ["living room", "lounge"], kind: 'thing' },
    { f: "long", en: ["long"], kind: 'thing' },
    { f: "man", en: ["man"], kind: 'thing' },
    { f: "market", en: ["market"], kind: 'thing' },
    { f: "meat", en: ["meat", "steak"], kind: 'thing' },
    { f: "medicine", en: ["medicine", "medication"], kind: 'thing' },
    { f: "milk", en: ["milk"], kind: 'thing', step: 5 },
    { f: "money", en: ["money"], kind: 'thing', step: 4 },
    { f: "morning", en: ["morning"], kind: 'thing', step: 8 },
    { f: "mother", en: ["mother", "mum", "mom"], kind: 'thing' },
    { f: "mountain", en: ["mountain"], kind: 'thing' },
    { f: "mouth", en: ["mouth"], kind: 'thing' },
    { f: "museum", en: ["museum"], kind: 'thing' },
    { f: "neighbour", en: ["neighbour", "neighbor"], kind: 'thing' },
    { f: "night", en: ["night"], kind: 'thing', step: 8 },
    { f: "nose", en: ["nose"], kind: 'thing' },
    { f: "notebook", en: ["notebook", "exercise book"], kind: 'thing' },
    { f: "office", en: ["office"], kind: 'thing' },
    { f: "onion", en: ["onion"], kind: 'thing' },
    { f: "open", en: ["open"], kind: 'thing', step: 9 },
    { f: "orange", en: ["orange"], kind: 'thing' },
    { f: "park", en: ["park"], kind: 'thing' },
    { f: "party", en: ["party"], kind: 'thing' },
    { f: "pasta", en: ["pasta", "noodles"], kind: 'thing' },
    { f: "pay", en: ["pay", "to pay"], kind: 'action' },
    { f: "pear", en: ["pear"], kind: 'thing' },
    { f: "pen", en: ["pen", "ballpoint pen"], kind: 'thing' },
    { f: "pencil", en: ["pencil"], kind: 'thing' },
    { f: "phone", en: ["phone", "telephone", "mobile phone"], kind: 'thing' },
    { f: "pig", en: ["pig"], kind: 'thing' },
    { f: "pizza", en: ["pizza"], kind: 'thing' },
    { f: "plane", en: ["plane", "airplane", "aeroplane"], kind: 'thing' },
    { f: "plate", en: ["plate"], kind: 'thing' },
    { f: "play", en: ["play", "to play"], kind: 'action' },
    { f: "police_officer", en: ["police officer", "policeman", "police"], kind: 'thing' },
    { f: "potato", en: ["potato", "potatoes"], kind: 'thing' },
    { f: "printer", en: ["printer"], kind: 'thing' },
    { f: "pupil", en: ["pupil", "schoolchild"], kind: 'thing' },
    { f: "radio", en: ["radio"], kind: 'thing' },
    { f: "rain", en: ["rain"], kind: 'thing' },
    { f: "read", en: ["read", "to read"], kind: 'action' },
    { f: "red", en: ["red"], kind: 'thing' },
    { f: "restaurant", en: ["restaurant"], kind: 'thing' },
    { f: "rice", en: ["rice"], kind: 'thing' },
    { f: "right", en: ["right", "to the right", "on the right"], kind: 'thing', step: 6 },
    { f: "roof", en: ["roof"], kind: 'thing' },
    { f: "run", en: ["run", "to run"], kind: 'action' },
    { f: "sad", en: ["sad"], kind: 'thing' },
    { f: "salad", en: ["salad"], kind: 'thing' },
    { f: "salt", en: ["salt"], kind: 'thing' },
    { f: "sandwich", en: ["sandwich"], kind: 'thing' },
    { f: "school", en: ["school"], kind: 'thing' },
    { f: "sea", en: ["sea", "ocean"], kind: 'thing' },
    { f: "sheep", en: ["sheep"], kind: 'thing' },
    { f: "shirt", en: ["shirt"], kind: 'thing' },
    { f: "shoes", en: ["shoes", "shoe"], kind: 'thing' },
    { f: "shop", en: ["shop", "store"], kind: 'thing', step: 9 },
    { f: "shower", en: ["shower"], kind: 'thing' },
    { f: "sing", en: ["sing", "to sing"], kind: 'action' },
    { f: "sit", en: ["sit", "to sit", "sit down"], kind: 'action' },
    { f: "skirt", en: ["skirt"], kind: 'thing' },
    { f: "sky", en: ["sky"], kind: 'thing' },
    { f: "sleep", en: ["sleep", "to sleep"], kind: 'action' },
    { f: "slow", en: ["slow"], kind: 'thing' },
    { f: "small", en: ["small", "little"], kind: 'thing', step: 9 },
    { f: "snow", en: ["snow"], kind: 'thing' },
    { f: "sofa", en: ["sofa", "couch"], kind: 'thing' },
    { f: "soup", en: ["soup"], kind: 'thing' },
    { f: "speak", en: ["speak", "talk", "to speak"], kind: 'action', step: 7 },
    { f: "spoon", en: ["spoon"], kind: 'thing' },
    { f: "stairs", en: ["stairs", "staircase"], kind: 'thing' },
    { f: "strawberry", en: ["strawberry"], kind: 'thing' },
    { f: "street", en: ["street", "road"], kind: 'thing', step: 2 },
    { f: "strong", en: ["strong"], kind: 'thing' },
    { f: "student", en: ["student"], kind: 'thing' },
    { f: "sugar", en: ["sugar"], kind: 'thing' },
    { f: "suitcase", en: ["suitcase"], kind: 'thing' },
    { f: "sun", en: ["sun"], kind: 'thing' },
    { f: "supermarket", en: ["supermarket"], kind: 'thing' },
    { f: "swim", en: ["swim", "to swim"], kind: 'action' },
    { f: "t-shirt", en: ["t-shirt", "tshirt"], kind: 'thing' },
    { f: "table", en: ["table"], kind: 'thing' },
    { f: "taxi", en: ["taxi", "cab"], kind: 'thing' },
    { f: "tea", en: ["tea"], kind: 'thing', step: 5 },
    { f: "teacher", en: ["teacher"], kind: 'thing' },
    { f: "television", en: ["television", "TV"], kind: 'thing' },
    { f: "ticket", en: ["ticket"], kind: 'thing', step: 2 },
    { f: "tired", en: ["tired"], kind: 'thing' },
    { f: "toilet", en: ["toilet", "bathroom", "restroom", "WC"], kind: 'thing', step: 2 },
    { f: "tomato", en: ["tomato"], kind: 'thing' },
    { f: "tooth", en: ["tooth", "teeth"], kind: 'thing' },
    { f: "tourist", en: ["tourist"], kind: 'thing' },
    { f: "train", en: ["train"], kind: 'thing' },
    { f: "train_station", en: ["station", "train station", "railway station"], kind: 'thing', step: 2 },
    { f: "tree", en: ["tree"], kind: 'thing' },
    { f: "trousers", en: ["trousers", "pants"], kind: 'thing' },
    { f: "university", en: ["university"], kind: 'thing' },
    { f: "village", en: ["village"], kind: 'thing' },
    { f: "waiter", en: ["waiter", "waitress"], kind: 'thing' },
    { f: "walk", en: ["walk", "go", "to go", "to walk"], kind: 'action', step: 3 },
    { f: "wash", en: ["wash", "to wash"], kind: 'action' },
    { f: "washing_machine", en: ["washing machine"], kind: 'thing' },
    { f: "water", en: ["water"], kind: 'thing', step: 2 },
    { f: "weather", en: ["weather"], kind: 'thing' },
    { f: "white", en: ["white"], kind: 'thing' },
    { f: "wind", en: ["wind"], kind: 'thing' },
    { f: "window", en: ["window"], kind: 'thing' },
    { f: "wine", en: ["wine"], kind: 'thing' },
    { f: "winter", en: ["winter"], kind: 'thing' },
    { f: "woman", en: ["woman"], kind: 'thing' },
    { f: "write", en: ["write", "to write"], kind: 'action' },
    { f: "yellow", en: ["yellow"], kind: 'thing' }
  ];
  // </singles>

  // A meaning as it is compared: lower case, "to " and articles off, (notes) off, one spelling (grey, gray)
  const SAME = { grey: 'gray', neighbour: 'neighbor', colour: 'color', children: 'child', people: 'person', telephone: 'phone', 'mobile phone': 'phone', 'cell phone': 'phone' };
  const NOT = { Star: 1 };   // German der Star is a celebrity (a star in the sky is der Stern)
  // Words whose English matches a single picture's but means something else: time as an occasion (not a clock), his (not hi),
  // right as correct or a legal right, a little as an amount (not small), a bathroom (the picture is a toilet), a country as a nation
  // (the picture is countryside), home as homeland or homeward, to go, to play an instrument, a doctor's title, a meat dish
  const NOT_SINGLE = {};
  ('Mal|Heimat|Land|Bad|ein bisschen|פעם|שלו|נכון|קצת|מעט|חדר אמבטיה|מדינה|ארץ|הביתה|לנגן|דוקטור|בשרי|vez|su|poco|un poco|baño|país|ir|' +
   'כתום|naranja~orange (colour)|רפואה|долгий|крепкий|πορτοκαλί|оранжевый|pomarańczowy|' +
   'του|δικαίωμα|λίγο|λίγος|μπάνιο|χώρα|πάω|раз|право|мало|немного|ванная|страна|домой|jego|mało|trochę|łazienka|kraj')
    .split('|').forEach(function (x) { NOT_SINGLE[x] = 1; });
  NOT['działać'] = 1;   // Polish: to work, as a machine does (the picture shows people at work)
  ['לשקר', 'mentir', 'kłamać', 'לזוז', 'להזיז', 'mover'].forEach(function (x) { NOT[x] = 1; });   // to lie as untruth, to move a thing (the pictures: lying down, moving house)
  function norm(s) {
    s = String(s).toLowerCase().replace(/\s*\([^)]*\)/g, ' ').replace(/^\s*(to|the|a|an)\s+/, '').replace(/\s+/g, ' ').trim();
    return SAME[s] || s;
  }
  function forms(s) {   // the meaning and its singular / plural
    const out = [s];
    if (/[^s]s$/.test(s)) out.push(s.slice(0, -1));
    else out.push(s + 's');
    return out;
  }
  // The main sense of a word: its first meaning, split where it gives two (a, b / c). A verb is told by its "to ".
  // The English meanings of a word: its en, or in the English course for German speakers (en is German there) its ens.
  function ens(w) { return w.ens || w.en || []; }
  function senses(w) {
    const first = String(ens(w)[0] || '');
    // a note that makes it another thing than the pictures show: to go by car, a cold you catch, hello on the phone, glass the material, old of a thing
    if (NOT[w.id] || /\((by vehicle|illness|[^)]*phone|material|things?\b)/.test(first)) return { list: [], verb: /^\s*to\s/i.test(first) };
    return { list: first.split(/[,/]/).map(norm).filter(Boolean), verb: /^\s*to\s/i.test(first) };
  }
  const VERBS = { eat: 1, drink: 1, talk: 1, speak: 1, pay: 1, buy: 1, go: 1, walk: 1, sleep: 1, work: 1, meet: 1, come: 1,
    read: 1, write: 1, swim: 1, dance: 1, play: 1, hike: 1, wait: 1, sit: 1, stand: 1, lie: 1, 'get up': 1, clean: 1, repair: 1, marry: 1, listen: 1, cry: 1, hang: 1, photograph: 1, bathe: 1, 'watch tv': 1,
    run: 1, read: 1, sleep: 1, give: 1, eat: 1, play: 1, swim: 1, laugh: 1, wash: 1, clean: 1, lie: 1, 'look at': 1, pack: 1, rest: 1, share: 1, choose: 1, move: 1, 'move in': 1, bake: 1, fry: 1, cut: 1, 'do handicrafts': 1, build: 1, paint: 1, draw: 1, renovate: 1, deliver: 1, collect: 1, ride: 1, surf: 1, chat: 1, dream: 1, hurry: 1, argue: 1, 'fall in love': 1, scold: 1, cough: 1, 'have a cold': 1 };
  // tag -> the ids of the words that show it; and every word's meanings (all of them), to keep wrong chips away from the picture
  function map(words) {
    const byTag = {}, want = {};
    KW_PICS.forEach(function (p) { p.tags.forEach(function (t) { const k = norm(t), l = want[k] || (want[k] = []); if (l.indexOf(t) < 0) l.push(t); }); });
    words.forEach(function (w) {
      if (!ens(w).length) return;
      const s = senses(w);
      s.list.forEach(function (m) {
        forms(m).forEach(function (f) {
          (want[f] || []).forEach(function (tag) {
            if (!!VERBS[tag] !== s.verb) return;   // "train" is not trainieren, "rain" is der Regen
            const ids = byTag[tag] || (byTag[tag] = []);
            if (ids.indexOf(w.id) < 0) ids.push(w.id);
          });
        });
      });
    });
    return byTag;
  }
  // Every meaning of a word (not only the main one), as compared: a wrong chip must not mean anything in the picture
  function allMeanings(w) {
    const out = [];
    ens(w).forEach(function (e) { String(e).split(/[,/]/).forEach(function (m) { m = norm(m); if (m) out.push.apply(out, forms(m)); }); });
    return out;
  }
  // A single picture -> the ids of the words that are it, by their main English meaning (a doing to a verb, a thing to a noun)
  function singleMap(words) {
    const want = {}, out = {};
    KW_SINGLES.forEach(function (p) { p.en.forEach(function (e) { const k = norm(e); (want[k] = want[k] || []).push(p); }); });
    words.forEach(function (w) {
      if (!ens(w).length || w.fn || NOT_SINGLE[w.id]) return;
      const s = senses(w);
      s.list.forEach(function (m) {
        forms(m).forEach(function (f) {
          (want[f] || []).forEach(function (p) {
            if ((p.kind === 'action') !== s.verb) return;
            const ids = out[p.f] || (out[p.f] = []);
            if (ids.indexOf(w.id) < 0) ids.push(w.id);
          });
        });
      });
    });
    return out;
  }
  // The Lazy Lagoon's softer rule: a word's picture by ANY of its meanings (not only the main one), a doing to a doing and a thing
  // to a thing, NOT and NOT_SINGLE still kept. Its single picture first, else the scenes it is tagged in.
  // Returns { id: { single: file or '', scenes: [scene files] } } for the words that have one.
  function lazyMap(words) {
    const sw = {}, tw = {}, out = {};
    KW_SINGLES.forEach(function (p) { p.en.forEach(function (e) { const k = norm(e); (sw[k] = sw[k] || []).push(p); }); });
    KW_PICS.forEach(function (p) { p.tags.forEach(function (t) { const k = norm(t); (tw[k] = tw[k] || []).push({ f: p.f, verb: !!VERBS[t] }); }); });
    words.forEach(function (w) {
      if (!ens(w).length || w.fn || NOT[w.id]) return;
      const ms = [], verb = /^\s*to\s/i.test(String(ens(w)[0] || ''));   // a doing or a thing: the word's first meaning says (einsteigen "board" is not a blackboard)
      ens(w).forEach(function (e) {
        e = String(e);
        if (/\((by vehicle|illness|[^)]*phone|material|things?\b)/.test(e)) return;   // another thing than the pictures show
        e.split(/[,/]/).forEach(function (m) { m = norm(m); if (m) forms(m).forEach(function (f) { ms.push({ m: f, verb: verb }); }); });
      });
      let single = '';
      const scenes = [];
      ms.forEach(function (x) {
        if (!single && !NOT_SINGLE[w.id]) (sw[x.m] || []).forEach(function (p) { if (!single && (p.kind === 'action') === x.verb) single = p.f; });
        (tw[x.m] || []).forEach(function (s) { if (s.verb === x.verb && scenes.indexOf(s.f) < 0) scenes.push(s.f); });
      });
      if (single || scenes.length) out[w.id] = { single: single, scenes: scenes };
    });
    return out;
  }
  // What a picture shows, as compared (its tags or its names): a wrong picture must show nothing the word means
  function shows(f) {
    const p = KW_PICS.filter(function (x) { return x.f === f; })[0] || KW_SINGLES.filter(function (x) { return x.f === f; })[0];
    const out = [];
    if (p) (p.tags || p.en).forEach(function (t) { out.push.apply(out, forms(norm(t))); });
    return out;
  }
  root.KW_LAZY_PICS = lazyMap;
  root.KW_PIC_SHOWS = shows;
  root.KW_PICS = KW_PICS;
  root.KW_SINGLES = KW_SINGLES;
  root.KW_PIC_MAP = map;
  root.KW_SINGLE_MAP = singleMap;
  root.KW_PIC_MEANS = allMeanings;
  root.KW_PIC_NORM = norm;
  if (typeof module !== 'undefined' && module.exports) module.exports = { pics: KW_PICS, singles: KW_SINGLES, map: map, singleMap: singleMap, meanings: allMeanings, norm: norm, lazyMap: lazyMap, shows: shows };
})(typeof self !== 'undefined' ? self : this);
