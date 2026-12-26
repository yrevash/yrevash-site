// Everything Shri Chhedi Lal, T.C., has to say. (Chhed = the hole he punches in your ticket.)
export const L = {
  bolt: ['ARREY! TICKET!', 'OYE! RUKO!', 'BETA! COME BACK!', 'NOT AGAIN!', 'TICKET DIKHAO!'],
  close: ['AAJA BETA, AAJA!', 'I CAN SMELL YOUR SHAMPOO!', 'GOT YOU! ...ALMOST!', 'ONE MORE SLIP, BETA!', 'MY HAND IS THIS FAR!', 'PAKDA! ...OH. NO.', 'KEEP TRIPPING, PLEASE!', 'THANK YOU, OBSTACLE!'],
  lost: ['TWO MINUTES... CHAI BREAK.', 'MY KNEES, BETA!', 'I WILL WAIT AT VIRAR!', 'THIRTY YEARS SERVICE... FOR THIS.', 'GO! I NEEDED THE AIR!', 'WHY DID I EAT THAT SAMOSA!'],
  shave: ['EVEN I CLOSED MY EYES!', 'SHOW-OFF!', 'YOUR MOTHER WILL HEAR OF THIS!', 'THAT WAS MY TRAIN!', 'LUCK IS NOT A TICKET!'],
  train: ['SURPRISE, BETA!', 'I TOOK THE FAST LOCAL!', 'WINDOW SEAT! ALSO, TICKET!', 'NEXT STOP: YOU!'],
  handcar: ['NO PETROL NEEDED!', 'MILEAGE IS EXCELLENT!', 'I DRIVE ALSO!', 'GOVERNMENT VEHICLE!'],
  platform: ['PFFFT! YOU?!', 'MY CHAI! MY SHIRT!', 'HEY! I WAS ON BREAK!'],
  roof: ['ROOF IS NOT FIRST CLASS!', 'GET DOWN! PIGEONS LIVE THERE!', 'ROOF TICKET IS EXTRA!'],
  umbrella: ['TICKETLESS FLYING ALSO?!', 'AIRPORT IS THE OTHER SIDE!', 'COME DOWN, KITE!'],
  chai: ['THAT WAS MY CHAI!', 'WHO GAVE YOU CHAI?!', 'NO SUGAR FOR YOU!'],
  magnet: ['THOSE ARE RAILWAY COINS!', 'FINE JAR! COME BACK!'],
  crash: ['TRAIN: 1. YOU: 0.', 'EVEN THE TRAIN ASKED FOR A TICKET!', 'BRAKES, BETA. BRAKES.', 'PHYSICS GIVES NO DISCOUNT!'],
  trip: ['THANK YOU, OBSTACLE!', 'BARRIER WORKS FOR ME!', 'THAT SIGN SAID STOP, BETA!'],
  grab: ['PAKDA GAYA!', 'THIRTY YEARS. NEVER MISSED ONE.', 'BAG AND BAGGAGE!', 'COME, WE TAKE PHOTO!'],
  pa: ['Passenger without ticket, kindly stop running.', 'The person on the roof is requested to buy a ticket.', 'Your attention please. Not you. The one running.', 'Platform number three. Fine number four hundred.'],
};
export const LED = n => [`${n * 3 + 1} TICKETLESS PASSENGER ARRIVING ON ROOF`, 'NEXT TRAIN: 2 MIN   NEXT FINE: NOW', 'INFO: THE T.C. IS BEHIND YOU', 'TICKETS ₹10   EXCUSES: NOT ACCEPTED', 'PLEASE MIND THE GAP AND THE MOUSTACHE', 'RUNNING LATE? SO IS EVERYONE'][n % 6];
export const EXCUSES = ['Sir, I am luggage.', 'The dog ate it. Then the dog took the train.', 'This is cardio.', 'My ticket is in my other pant.', 'I was chasing YOU, sir.', 'Just one station. Twenty times.', 'The queue was till Pune, sir.',
  'My horoscope said no queues today.', 'I thought it was a marathon.', 'Ticket is loading, sir. Since morning.', 'I left it at home. Home is on the train.', 'My friend has it. I have no friends.', 'I got off before you asked.', 'The roof has no ticket counter.', 'Exam is at 9, sir. It is 11.', 'I am a ticket checker too. In training.', 'I bought it in my dream.', 'It was a very small ticket.', 'Sir, look behind you!', 'I only run when chased.'];
export const REMARKS = { crash: ['Hit the train. Train is fine.', 'Fast legs. Slow eyes.', 'Good running. Bad direction.', 'Stopped by a very big ticket checker.'], trip: ['Stopped by a barrier. As designed.', 'Jumped late. Like the 8:42.', 'Good running. Bad ducking.'], grab: ['Tripped twice. Caught once. Enough.', 'Bag was very easy to hold.', 'Recommend for Olympics. After fine.'] };
export const TITLES = [[0, 'PLATFORM PERSON'], [400, 'WINDOW-SEAT HOPEFUL'], [900, 'DOOR HANGER'], [1600, 'FAST LOCAL'], [2600, 'ROOFTOP REGULAR'], [4000, 'TERROR OF THE WESTERN LINE'], [6000, 'LEGEND OF VIRAR']];
export const titleFor = d => TITLES.filter(t => d >= t[0]).pop()[1];
