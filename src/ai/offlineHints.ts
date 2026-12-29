/**
 * Lifeline for basic mode (English): three things the learner could say
 * *to the question Chatty just asked* — simple, natural, and a stretch.
 * Fill-in parts are shown as "…" so learners add their own details.
 */

type Three = [string, string, string];
const S: [RegExp, Three][] = [
  // ---------- Getting to know you
  [/what'?s your name|who are you/i, ["I'm … .", "Hi, I'm … . Nice to meet you!", "My name's … , but my friends call me … ."]],
  [/where are you from|from originally/i, ["I'm from … .", "I'm originally from … , but I live here now.", "I grew up in … . It's a small city near … ."]],
  [/what do you do|work or study|what do you do for work/i, ["I'm a … .", "I work as a … at a … .", "I'm a … . I've been doing it for … years, and I really enjoy it."]],
  [/weekend|free time|for fun|after work|spend your weekends/i, ["I like to … .", "I usually … with my family.", "It depends! If the weather's nice, I … , but sometimes I just relax at home."]],
  [/how long have you (lived|been)|how long have you worked/i, ["For … years.", "I've lived here for about … years.", "I've been here since … , so almost … years now."]],
  [/brothers or sisters/i, ["Yes, I have one … .", "I have … brothers and … sister.", "I'm the youngest of … . We're very close."]],
  [/favou?rite food/i, ["I love … .", "My favourite food is … . My mum makes it best!", "I can't choose! But if I had to, I'd say … , because … ."]],
  [/why are you learning english/i, ["For my job.", "I need English for my work and for travel.", "I'm preparing for an exam, and I want to feel more confident at work."]],
  [/do you like living here|like it here|think about (here|the city)/i, ["Yes, I like it.", "Yes, I really like it. The people are friendly.", "Mostly, yes! I love the food, but the summer is very hot."]],
  [/miss most/i, ["My family.", "I miss my family and the food.", "I really miss my mum's cooking and the beach near my house."]],
  [/good places to eat/i, ["Yes, try … .", "There's a nice café called … near the park.", "You have to try … . The food is amazing and it's not expensive."]],
  [/cook at home/i, ["Yes, I cook … .", "Yes! I often make … .", "Sometimes. My best dish is … — everyone loves it."]],
  [/best place to visit/i, ["… is beautiful.", "You should visit … . It's beautiful.", "Definitely … ! It has amazing beaches and the food is great."]],
  [/what kind of music/i, ["I like pop music.", "I like pop and some old songs.", "I listen to everything, but my favourite singer is … ."]],
  [/beach or the mountains/i, ["The beach.", "I prefer the beach. I love swimming.", "The mountains, actually. I love the cool air and the quiet."]],
  [/movies|last one you saw/i, ["Yes, I like movies.", "Yes! The last one I saw was … .", "I love movies. I just watched … . It was really funny."]],
  [/really good at/i, ["I'm good at cooking.", "I think I'm good at … .", "People say I'm good at … , but I'm still learning!"]],
  [/free day tomorrow/i, ["I would sleep!", "I'd go to the beach with my family.", "I'd sleep late, have a big breakfast, and go for a long walk."]],
  [/plans for (this week|the holidays|the rest of the day)|any plans/i, ["Not really.", "I'm going to visit my family.", "I'm planning a short trip to … . I can't wait!"]],
  [/breakfast today/i, ["Eggs and bread.", "I had eggs and coffee.", "Just a coffee, to be honest! I was in a hurry."]],
  [/weather like/i, ["It's hot.", "It's hot and sunny most of the year.", "It's very hot in summer, but the winter is lovely."]],
  [/morning person or a night person/i, ["A morning person.", "I'm a night person. I hate waking up early!", "Definitely a morning person. I do my best work before ten."]],
  [/want to learn this year/i, ["English!", "I want to speak English better.", "I'd love to learn to swim, and to speak English more confidently."]],
  [/favou?rite place in this city/i, ["The beach.", "I love the park near my house.", "My favourite place is … . It's quiet, and the view is amazing."]],
  // ---------- Café / restaurant / shop
  [/what can i get|what are you having/i, ["A latte, please.", "Can I have a medium latte, please?", "Could I get a small cappuccino with oat milk, please?"]],
  [/what size/i, ["Medium, please.", "A medium, please.", "Large, please. It's been a long day!"]],
  [/any milk/i, ["No milk, thanks.", "Oat milk, please.", "Could I have almond milk, please?"]],
  [/for here or to go/i, ["To go, please.", "For here, please.", "To go, please. I'm in a bit of a hurry."]],
  [/anything to eat/i, ["No, thanks.", "Yes, a croissant, please.", "What do you recommend? Something sweet, maybe."]],
  [/name for the order/i, ["It's … .", "It's … . That's M-A-R-I-A.", "Sure, it's … ."]],
  [/card or cash/i, ["Card, please.", "By card, please.", "Can I pay by phone?"]],
  [/busy day/i, ["Yes, very busy.", "Yes, I have a lot of meetings today.", "Not too bad, actually! Just a few errands."]],
  [/table for how many/i, ["Two, please.", "A table for two, please.", "For four, please. Could we sit by the window?"]],
  [/been here before/i, ["No, first time.", "No, it's my first time here.", "Yes, a few times! The food is great."]],
  [/something to drink/i, ["Water, please.", "Can I have a lemonade, please?", "Just water for me, and a coffee for my friend, please."]],
  [/ready to order/i, ["Yes, please.", "Yes. I'd like the chicken, please.", "Could we have a few more minutes, please?"]],
  [/steak cooked/i, ["Medium, please.", "Medium rare, please.", "Well done, please. I don't like it pink."]],
  [/allergies/i, ["No, none.", "Yes, I'm allergic to nuts.", "No allergies, but I don't eat pork."]],
  [/how is everything tasting/i, ["It's great, thanks.", "Delicious, thank you!", "It's lovely, but could I have some more water, please?"]],
  [/dessert menu/i, ["No, thank you.", "Yes, please! I'd love to see it.", "I'm full, but maybe I can share something small."]],
  [/bring the bill|together or separately/i, ["Yes, please.", "Yes, please. Together, please.", "Could we pay separately, please?"]],
  [/how can i help|looking for something|can i help you/i, ["I'm looking for … .", "Excuse me, where is the … ?", "Yes, please. I'd like to return this jacket."]],
  [/everything ok with your purchase|what'?s wrong with it/i, ["It's too small.", "It doesn't fit. It's too small.", "There's a hole in it, and I only wore it once."]],
  [/when did you buy it/i, ["Last week.", "I bought it last Saturday.", "About a week ago, I think."]],
  [/the receipt/i, ["Yes, here.", "Yes, here you are.", "I'm afraid I lost it. Can I still return it?"]],
  [/refund or an exchange/i, ["A refund, please.", "I'd like an exchange, please.", "An exchange, please. Do you have it in a large?"]],
  [/used it/i, ["No, never.", "No, I haven't used it.", "Only once, and then I saw the problem."]],
  [/different size or colou?r/i, ["Yes, please.", "Yes, a large, please.", "Do you have it in blue, in a medium?"]],
  // ---------- Travel
  [/passport and ticket/i, ["Here you are.", "Sure, here's my passport.", "Of course. Here's my passport, and the ticket is on my phone."]],
  [/where are you flying/i, ["To Toronto.", "I'm flying to Toronto.", "I'm going to Toronto to visit my sister."]],
  [/how many bags/i, ["One bag.", "Just one bag, please.", "Two bags, and this small one is my hand luggage."]],
  [/pack your bags yourself/i, ["Yes.", "Yes, I did.", "Yes, I packed them myself this morning."]],
  [/window seat or an aisle/i, ["Window, please.", "A window seat, please.", "An aisle seat, please. I like to stretch my legs."]],
  [/purpose of your visit/i, ["Holiday.", "I'm here on holiday.", "I'm visiting my family for two weeks."]],
  [/how long are you planning to stay|how many nights/i, ["Two weeks.", "For three nights.", "About two weeks. I leave on the twentieth."]],
  [/where will you be staying/i, ["At a hotel.", "At my sister's house.", "At the Park Hotel, in the city centre."]],
  [/first time (visiting|in the city|at this)/i, ["Yes, first time.", "Yes, it's my first time here.", "No, I came here two years ago, and I loved it."]],
  [/reservation with us|booking under/i, ["Yes, under … .", "Yes, I have a booking under … .", "Yes, I booked a double room under the name … ."]],
  [/add (it|breakfast)/i, ["Yes, please.", "Yes, please. How much is it?", "No, thank you. I'll eat outside."]],
  [/room with a view|quiet room/i, ["A quiet room, please.", "A room with a view, please.", "A quiet room, please. I'm a light sleeper."]],
  [/help you with your luggage/i, ["Yes, please.", "Yes, please. Thank you!", "No, thanks. I only have one small bag."]],
  [/everything ok with your room/i, ["Yes, it's great.", "It's lovely, thank you.", "It's nice, but the air conditioning isn't working."]],
  [/taxi or a restaurant/i, ["A taxi, please.", "Can you recommend a restaurant?", "Could you call me a taxi to the airport at six, please?"]],
  [/walking, or taking the bus/i, ["Walking.", "I'm walking.", "I'm walking. Is it far?"]],
  [/does that make sense|is that ok/i, ["Yes, thanks.", "Yes, I understand. Thank you!", "Sorry, could you say that again, a bit slower?"]],
  [/what are you going to do there/i, ["Meet a friend.", "I'm meeting a friend there.", "I have an appointment at three."]],
  [/map on your phone/i, ["Yes.", "Yes, I do. Thanks!", "No, my battery is low. Could you write it down?"]],
  // ---------- Phone booking / doctor
  [/what would you like to book/i, ["A haircut, please.", "I'd like to book a haircut.", "I'd like a haircut and a colour, please."]],
  [/which day works best/i, ["Saturday.", "Saturday, if possible.", "Any weekday after five works for me."]],
  [/morning or the afternoon/i, ["Morning, please.", "The afternoon is better for me.", "The morning, please. Before eleven, if possible."]],
  [/which do you prefer/i, ["Thursday, please.", "Thursday at ten is perfect.", "Tuesday at three works best for me."]],
  [/take your name|spell that/i, ["It's … .", "It's … . M-A-R-I-A.", "My name is … . That's M for Mike, A for Apple…"]],
  [/phone number/i, ["It's … .", "Sure, it's 555 … .", "It's 555 … . You can also text me."]],
  [/visited us before/i, ["No.", "No, it's my first time.", "Yes, I came last year."]],
  [/problem today|how are you feeling/i, ["My stomach hurts.", "I have a headache and a fever.", "I've had a bad cough for three days."]],
  [/how long have you felt/i, ["Two days.", "Since yesterday.", "For about three days. It started on Monday."]],
  [/does it hurt|where exactly/i, ["Yes, here.", "Yes, it hurts here, on the right.", "It hurts a lot when I walk or eat."]],
  [/fever/i, ["Yes, a little.", "Yes, I have a small fever.", "I think so. I feel hot and cold."]],
  [/taking any medicine/i, ["No.", "No, I'm not taking anything.", "Just some painkillers, but they don't help."]],
  [/sleeping well/i, ["Not really.", "No, I can't sleep well.", "Not really. I wake up a lot at night."]],
  [/had this problem before/i, ["No, never.", "No, this is the first time.", "Yes, once, about a year ago."]],
  // ---------- Work & small talk
  [/welcome to the team|first day|show you around/i, ["Thank you!", "Thanks, nice to meet you!", "Thank you! I'm a bit nervous, but excited."]],
  [/what will you be working on|working on at the moment/i, ["Sales.", "I'll be working on the sales team.", "I'm working on a new project for our biggest client."]],
  [/where did you work before/i, ["At a hotel.", "I worked at a hotel for three years.", "Before this, I worked in customer service at a bank."]],
  [/commute|trip here/i, ["It was OK.", "Not bad! I took the bus.", "A bit long — there was a lot of traffic."]],
  [/coffee or tea/i, ["Coffee, please.", "I'm a coffee person!", "Tea, please. No sugar."]],
  [/any questions so far/i, ["Where is the bathroom?", "What time is lunch?", "Who should I ask if I need help?"]],
  [/lunch together/i, ["Yes, sure!", "I'd love to, thanks!", "Sure! Where do you usually go?"]],
  [/how'?s your week|how are you today/i, ["Good, thanks!", "Busy, but good. How about you?", "Pretty good, thanks! It's been a busy week."]],
  [/eleven o'?clock meeting/i, ["Yes, me too.", "Yes, I'm here for that too.", "Yes! I came early to get a good seat."]],
  [/good weekend/i, ["Yes, thanks.", "Yes, I stayed home and relaxed.", "Lovely, thanks! I went to the beach with my family."]],
  [/busy at the moment/i, ["Yes, very.", "Yes, it's a busy month.", "A little! We have a big deadline on Friday."]],
  [/which team|which company/i, ["Sales.", "I'm in the marketing team.", "I work in finance, on the third floor."]],
  [/with the company|current role/i, ["Two years.", "About two years now.", "Almost three years. Time goes fast!"]],
  [/enjoying the conference|what brings you here/i, ["Yes, it's great.", "Yes! The talks are really interesting.", "I'm here to meet new people and learn about AI."]],
  [/which talk/i, ["The AI talk.", "I liked the talk about AI.", "The one about customer service. It gave me lots of ideas."]],
  [/connect on linkedin/i, ["Yes, sure!", "Sure, here's my card.", "Of course! Let's stay in touch."]],
  [/staying for the drinks/i, ["Maybe!", "Yes, I'll stay for a bit.", "I can't tonight, sadly. Maybe next time!"]],
  [/travel much for work/i, ["Not much.", "Sometimes, maybe twice a year.", "Quite a lot! I was in Dubai last month."]],
  [/working from home or in the office/i, ["From home.", "I prefer the office.", "A mix of both is perfect for me."]],
  [/how big is your team/i, ["Five people.", "We're a team of eight.", "It's small — just five of us, but we work well together."]],
  // ---------- Interview
  [/tell me (a little )?about yourself/i, ["I'm a … from … .", "I'm a teacher with five years of experience.", "I'm a teacher from the Philippines. I love helping people learn."]],
  [/why do you want this job/i, ["I like your company.", "I love this kind of work, and your company has a great reputation.", "I want to grow in my career, and this role is a perfect fit for my skills."]],
  [/biggest strengths/i, ["I am hard-working.", "I'm very patient and organised.", "I'm a good listener, and I stay calm under pressure."]],
  [/problem you solved/i, ["Once, a customer was angry.", "A client was unhappy, so I called them and fixed the problem.", "We were late on a project, so I made a new plan, and we finished on time."]],
  [/weakness/i, ["My English.", "I sometimes work too much.", "I find it hard to say no, so I'm learning to plan my time better."]],
  [/five years/i, ["Manager.", "I see myself as a team leader.", "I hope to lead a team and help new people grow."]],
  [/questions for me|final questions|anything else you would like/i, ["When can I start?", "What does a typical day look like?", "What training do you offer new staff?"]],
  // ---------- Rent
  [/apartment! what do you think|interested\?/i, ["It's nice.", "It's lovely, but a bit expensive.", "I like it! Is the rent negotiable?"]],
  [/how long do you want to rent/i, ["One year.", "For one year, please.", "At least a year, maybe longer."]],
  [/any pets/i, ["No.", "No, I don't have pets.", "Yes, one small cat. Is that OK?"]],
  [/should be cheaper|best offer/i, ["1,800?", "Could you do eighteen hundred a month?", "It's far from the metro, so I think eighteen hundred is fair."]],
  [/when could you move in/i, ["Next month.", "From the first of next month.", "As soon as possible — I need to leave my flat by the end of the month."]],
  // ---------- Business meetings
  [/how'?s your project going|update on your work/i, ["It's going well.", "It's going well. We finished the first part.", "Good progress! We're about 80% done, and on track for Friday."]],
  [/what did you finish/i, ["The report.", "I finished the sales report.", "I finished the report and sent it to the client."]],
  [/blocking you/i, ["No, nothing.", "Not right now, thanks.", "Yes, I'm waiting for the data from the IT team."]],
  [/will it be ready|when will it be ready/i, ["On Friday.", "It will be ready by Friday.", "I think by Friday, if we get the data on time."]],
  [/need help from anyone/i, ["No, thanks.", "Yes, I need help from design.", "Could someone from IT help me with the data?"]],
  [/priorities for next week/i, ["The report.", "My priority is the client report.", "First, the client report. Then I'll start planning the new project."]],
  [/action items/i, ["Send the report.", "I'll send the report by Friday.", "I'll update the plan and email everyone by tomorrow."]],
  [/any risks/i, ["No.", "Maybe a small delay.", "The main risk is the deadline, so we may need extra help."]],
  [/what are you going to show us|why we should work with you/i, ["Our new app.", "I'd like to show you our new booking app.", "We can save you time and money. Let me show you how."]],
  [/different from your competitors/i, ["It's faster.", "It's faster and easier to use.", "It's faster, cheaper, and we offer 24-hour support."]],
  [/how much does it cost|how much will it cost/i, ["500 a month.", "It's 500 dollars a month.", "It's 500 a month, but there's a discount for one year."]],
  [/example of a client/i, ["A hotel uses it.", "Yes, a big hotel in Doha uses it.", "Sure. A hotel chain uses it, and they saved 20% in the first year."]],
  [/how long does it take|how long would it take/i, ["Two weeks.", "About two weeks.", "Around two weeks, and we train your team too."]],
  [/something goes wrong|what are the risks/i, ["We help you.", "We have 24-hour support.", "Our team will fix it quickly. We also check everything every week."]],
  [/why is it worth it/i, ["It saves time.", "It saves you time and money.", "It saves about ten hours a week, so it pays for itself."]],
  [/next steps/i, ["I'll send an email.", "I'll send you a proposal this week.", "I'll email a summary today, and we can meet again next week."]],
  [/talk about the contract|discuss the price/i, ["Yes, sure.", "Yes, let's start with the price.", "Of course. We'd like to agree on the price and delivery today."]],
  [/what volume/i, ["1,000 units.", "About a thousand units a month.", "We're thinking of a thousand units, maybe more next year."]],
  [/what can you offer/i, ["5% discount.", "We can offer a 5% discount.", "If you order more, we can offer 7%."]],
  [/pay within thirty days/i, ["Yes.", "Yes, that's fine.", "Could we make it forty-five days?"]],
  [/delivery date/i, ["End of March.", "We need it by the end of March.", "Ideally by March 15th, at the latest the end of March."]],
  [/two-year contract/i, ["Yes.", "Yes, we can do that.", "Possibly. Let me check with my manager."]],
  [/final offer/i, ["Yes.", "Yes, it's our final offer.", "I'm afraid so. That's the best we can do."]],
  [/summari[sz]e what we agreed|summari[sz]e the next steps/i, ["Yes.", "Sure. We agreed on the price and the date.", "So, we agreed on a 5% discount, payment in thirty days, and delivery in March."]],
  [/on track with our project|news about the project/i, ["Sorry, it's late.", "I'm afraid the project is a little late.", "I'm sorry to say there's a delay. Let me explain."]],
  [/why is it late|why did it take so long/i, ["Supplier problem.", "Our supplier had a problem.", "I'm sorry. Our supplier was late, and that delayed everything."]],
  [/what are you going to do about it/i, ["We will fix it.", "We'll add more people to the team.", "We'll work extra hours, and I'll update you every week."]],
  [/guarantee the new date/i, ["Yes.", "Yes, I can promise that.", "I'm confident we can, and I'll update you every Friday."]],
  [/extra cost/i, ["No.", "No, there's no extra cost.", "No extra cost. We'll also give you a small discount."]],
  [/not happen again/i, ["We'll check more.", "We'll check the plan every week.", "We'll have weekly check-ins and a backup supplier."]],
  [/arrived late|not happy|order was a week late/i, ["I'm so sorry.", "I'm very sorry to hear that.", "I'm so sorry about that. Can I have your order number, please?"]],
  [/get a refund/i, ["Yes, of course.", "Yes, we can give you a full refund.", "Of course. Or we can send a new one by express."]],
  [/replacement take/i, ["Three days.", "About three days.", "Two to three days. We'll send it by express."]],
  [/order from you again/i, ["We are sorry.", "We'll do better, I promise.", "We'll give you 20% off your next order."]],
  [/in an email/i, ["Yes.", "Of course, I'll email you today.", "Sure. I'll send it within the hour."]],
  [/talk to me about something|what'?s this meeting about/i, ["My salary.", "I'd like to talk about my salary.", "Thanks for your time. I'd like to discuss a possible raise."]],
  [/achieved this year/i, ["I finished three projects.", "I finished three big projects on time.", "I led three projects and saved the company about 20%."]],
  [/specific example/i, ["The website project.", "I led the new website project.", "I led the website project, and sales went up 15%."]],
  [/salary did you have in mind/i, ["10% more.", "I was thinking of 10% more.", "Around 10%, which is in line with the market."]],
  [/why now/i, ["I do more work now.", "I have more responsibilities now.", "I've taken on a lot more work this year, and I'd like that recognised."]],
  [/extra responsibilities/i, ["I can lead the team.", "I can train new staff.", "I'd be happy to lead the new team and train new staff."]],
  [/review it in three months/i, ["OK.", "OK, that sounds fair.", "That's fine, if we can agree on clear goals."]],
  [/what'?s your idea|had an idea/i, ["A new booking system.", "I think we should use a new booking system.", "I'd like to suggest a new booking system to save time."]],
  [/what problem does it solve/i, ["Customers wait.", "Customers wait too long.", "Customers wait too long, and we lose some of them."]],
  [/who else needs to be involved/i, ["The IT team.", "The IT team and the managers.", "IT, the front desk team, and maybe finance."]],
  [/measure if it works/i, ["Waiting time.", "We can check the waiting time.", "We can track waiting time and customer reviews."]],
  [/one-page summary/i, ["Yes.", "Of course. I'll send it today.", "Sure, I'll send it by tomorrow morning."]],
  [/hear me|on mute|frozen|broke up/i, ["Yes, I can hear you.", "Sorry, can you hear me now?", "Sorry, my internet is slow. Can you hear me now?"]],
  [/share your screen/i, ["Yes, one second.", "Sure, I'm sharing now.", "Of course. Can you see my screen?"]],
  [/send them by email/i, ["Yes.", "Sure, I'll send them now.", "Of course. I'll email them right after the call."]],
  [/where were we/i, ["The budget.", "We were talking about the budget.", "No problem! We were discussing the budget for next year."]],
  [/next point on the agenda/i, ["Yes.", "Yes, let's move on.", "Yes. Next is the timeline."]],
  [/anything else we should cover/i, ["No, that's all.", "No, I think that's everything.", "Just one thing: can we confirm the date?"]],
  [/talk again next week/i, ["Yes.", "Yes, that works for me.", "Sure. How about Tuesday at ten?"]],
  // ---------- Playful scenes
  [/napkin|piece|what does it mean/i, ["It's about love.", "It's about how life is messy.", "It shows that beauty is everywhere, even on a napkin."]],
  [/pay for this/i, ["Because it's special.", "Because it's unique. Nobody has one.", "Because one day, I'll be famous!"]],
  [/how long did it take/i, ["Five minutes.", "Five minutes… and thirty years of practice.", "Only five minutes, but I thought about it for a year."]],
  [/what is it called/i, ["'Napkin'.", "It's called 'Tuesday Feelings'.", "I call it 'The Last Coffee'."]],
  [/how much do you want/i, ["$100.", "Five hundred dollars.", "For you? Only one million."]],
  [/pineapples|where did you get them/i, ["From the market.", "I bought them at the market.", "It's a long story… I won them in a competition."]],
  [/where are you taking them/i, ["To my grandmother.", "To my grandmother's party.", "To a pineapple festival, of course!"]],
  [/why forty/i, ["I like forty.", "Because there are forty guests.", "Thirty-nine is an unlucky number!"]],
  [/can i have one/i, ["Yes, take one.", "Sure, here you go!", "Only if you let me go!"]],
  [/leaving already|holiday photos|go so early|is so important/i, ["Sorry, I have to go.", "Sorry, I have an early meeting tomorrow.", "I'd love to stay, but I have to work early tomorrow."]],
  [/one more drink/i, ["No, thank you.", "No, thanks. I'm driving.", "I'd better not. Maybe next time!"]],
  [/cousin is about to sing|are you sure/i, ["Yes, I'm sure.", "Yes, sorry! I really have to go.", "Oh no… OK, five more minutes!"]],
  [/when will you come back/i, ["Next week.", "Next weekend, I promise!", "Very soon! Let's have lunch next week."]],
  [/cereal|soup|broth|change my mind|convince/i, ["No, it isn't.", "Cereal is not soup, because soup is hot.", "I disagree. Soup is cooked, but cereal isn't."]],
  [/best friend say|do it again|joking with me|one sentence/i, ["Yes!", "My friend would laugh.", "Honestly? I'd do it again tomorrow."]],
];

/** Simple, natural and stretch answers to a question, by its shape. */
function byShape(q: string): Three {
  if (/^(do|does) you\b/i.test(q)) return ['Yes, I do.', 'Yes, I do. I really …', "Not really. I prefer … , because … ."];
  if (/^(are|is) (you|it|that|this)\b/i.test(q)) return ['Yes.', 'Yes, I am.', "Not really, to be honest. I'm … ."];
  if (/^(have|has) you\b/i.test(q)) return ['Yes, I have.', "No, I haven't. Not yet.", "Yes, once! It was … ."];
  if (/^(can|could|would|will) you\b/i.test(q)) return ['Yes, sure.', 'Of course!', "I'm sorry, I can't, but I can … ."];
  if (/\bor\b/i.test(q)) return ['The first one.', 'The second one, please.', "I'm not sure. What do you recommend?"];
  if (/^how long\b/i.test(q)) return ['Two years.', 'For about two years.', "Since … , so about … years."];
  if (/^how many\b/i.test(q)) return ['Two.', 'Just two.', 'About … , I think.'];
  if (/^when\b/i.test(q)) return ['Tomorrow.', 'Next week, I think.', 'Probably on Friday, if everything goes well.'];
  if (/^where\b/i.test(q)) return ['At home.', 'In the city centre.', 'Near … , close to the park.'];
  if (/^why\b/i.test(q)) return ['Because I like it.', 'Because it is important to me.', 'Mainly because … , and also because … .'];
  if (/^how\b/i.test(q)) return ['Good, thanks!', 'Pretty good, thank you!', 'Not bad! A bit busy, but good.'];
  return ['I think … .', 'Well, I think … , because … .', "That's a good question! For me, … ."];
}

/** Three replies the learner could give to Chatty's last question (easiest first for beginners). */
export function suggestReplies(lastAi: string, beginner: boolean): string[] {
  const parts = lastAi.split(/(?<=[.!?])\s+/);
  const q = [...parts].reverse().find((p) => /\?$/.test(p)) ?? parts[parts.length - 1] ?? '';
  const hit = S.find(([re]) => re.test(q))?.[1] ?? S.find(([re]) => re.test(lastAi))?.[1] ?? byShape(q);
  return beginner ? [...hit] : [hit[1], hit[2], hit[0]];
}

/** A fuller version of a very short answer, built around the learner's own words ("two" → "Two bags, and this small one is my hand luggage."). */
export function fullerAnswer(question: string, said: string): string | null {
  const parts = question.split(/(?<=[.!?])\s+/);
  const q = [...parts].reverse().find((p) => /\?$/.test(p)) ?? '';
  const hit = S.find(([re]) => re.test(q))?.[1];
  const words = said.toLowerCase().match(/[a-z0-9']+/g)?.filter((w) => w.length > 1 && !/^(the|a|an|and|yes|no|ok|okay|please|thanks|um)$/.test(w)) ?? [];
  if (!hit || !words.length) return null;
  const fits = [hit[2], hit[1]].filter((h) => !h.includes('…') && words.every((w) => h.toLowerCase().includes(w)));
  return fits.find((h) => h.toLowerCase() !== said.toLowerCase().trim()) ?? null;
}

/** Chatty reacts to the Curveball event that just happened, then asks what to do. */
const CURVE: [RegExp, string, string][] = [
  [/espresso machine|steam/i, 'Whoa! The coffee machine just exploded! Are you OK? Should we move to another table?', 'Wow, the coffee machine just exploded! Shall we take a short break and continue in five minutes?'],
  [/stranger|folded note/i, 'Wait… that man just gave you a note! What does it say? Read it to me!', 'Sorry, did someone just hand you a note? Is it something urgent?'],
  [/boss/i, "Uh-oh, your boss is coming this way! Quick, what are you going to tell them?", 'Oh, here comes your manager. Do you want to give them a quick update?'],
  [/lights go out|dog/i, "Oh no, the lights just went out! I can't see anything. What should we do?", "The power's out! Shall we wait a few minutes, or reschedule?"],
  [/phone rings|mum|mom/i, "Your phone keeps ringing! It's your mum. Aren't you going to answer it?", 'Your phone is ringing. Do you need to take that call? No problem if you do.'],
  [/musician/i, "WOW, that music is SO loud! Sorry, what did you say? Can you say it louder?", 'Sorry, the music outside is very loud. Could you repeat that, please?'],
  [/inside-out|shirt/i, "Um… don't look now, but your shirt is inside-out! Did you get dressed in the dark?", "Sorry to mention it, but I think your shirt is inside-out. Do you want a minute?"],
  [/pigeon/i, 'Ha! A pigeon is on our table! It looks hungry. What do we do?', 'Oh dear, a pigeon just landed on the table. Shall we move somewhere else?'],
  [/shouts your name/i, 'Someone just shouted your name! Do you know them? Who is it?', 'Someone over there is calling your name. Do you know them?'],
  [/rain/i, "Oh no, it's pouring! We're getting so wet! Where should we go?", "It's raining really hard now. Shall we continue inside?"],
];
export function curveballReaction(event: string, business: boolean): string {
  const hit = CURVE.find(([re]) => re.test(event));
  if (hit) return business ? hit[2] : hit[1];
  return business ? "Well, that wasn't on the agenda! How should we handle this?" : 'Whoa — did you see that?! What do we do now?';
}
