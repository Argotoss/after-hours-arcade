(() => {
  "use strict";

  function revise(week, story) {
    // CityHall has already worked the previous edition into the scene.
    // Give each angle its own first paragraph for the shorter inside columns.
    const [opening, middle, closing] = story.body;
    const angles = Object.fromEntries(story.options.filter(o => !o.exclusive).map(o => [o.id, o]));

    switch (week) {
      case 1:
        angles.rose.body = [
          opening,
          middle,
          "Clara Reed would move the night desk to City Hall. We commend to the Reform candidate one measurement before she orders the fittings.",
          "Stand a small boy in a man’s boots on the pavement and see how high he can reach."
        ];
        angles.books.body = [
          "At No. 9 Salt Lane we laid the ward captain’s book beside the night clerk’s. A finger run down either page makes precisely the same journey through Bellweather.",
          "On the left we print six addresses from the night clerk’s list of calls. On the right stand the same six, copied into Mayor Vale’s canvass book. Beside each the captain has room to enter a preference.",
          "Miss Reed asked us to stay another ten minutes to see what the clerk wrote down. We stayed. A neighbour reading these columns can now tell who sent for a doctor as readily as the captain can."
        ];
        angles.rounds.body = [
          "Mrs. Finch gave our man the reins while she went upstairs. He had time to make the acquaintance of the horse and to read the name on the door. It was that of Miss Reed’s treasurer.",
          "Three times in the course of the night a message from the Blue Room sent us off at a trot. At none of the three doors did the midwife ask to see a party ribbon. She took no fee.",
          "We should like to keep the little office in Salt Lane open. A sick household may change its politics between supper and breakfast and still know where to send the boy."
        ];
        break;

      case 2:
        angles.hat.body = [
          opening,
          middle,
          "Mayor Vale wishes the men thanked in print. A good many of the city’s sick, he says, have had a doctor in the night on the strength of Friday’s collection.",
          closing
        ];
        angles.sundays.body = [
          "Two men on the street gang let the foreman’s derby go by and went home with their dimes. We went back through the Sunday duty lists to see what the saving had cost them.",
          opening,
          "Six lists lie before us. Neither man has had a turn at the extra wages in all six weeks. The foreman who makes out the lists holds the hat for the Blue Room collection.",
          "One of the two has kept a note in the foreman’s hand. We give it entire. “Hat first.”"
        ];
        angles.box.body = [
          "We counted hands at the sweepers’ meeting. Forty-one went up to keep the Blue Room collection going on terms of the men’s own choosing. Eight went up against.",
          opening,
          "The resolution calls for a collector elected by the gang and a locked box. Each man is to have a moment alone with it after drawing his pay.",
          "By all means let the foreman know how much the yard gives on Friday. The sum a man takes home is a matter for his own supper table."
        ];
        break;

      case 3:
        angles.merit.body = [
          opening,
          "Each paper bears a number. The name that goes with it stays under seal until the marks are down. For an hour at least a ward captain can do as little for his nephew as we can for ours.",
          "Miss Reed would fill every vacant desk at City Hall in this fashion. We commend the experiment to any young clerk who has worn out a good pair of cuffs waiting in a ward club."
        ];
        angles.pike.body = [
          "The judges had finished praising the neatest account of a week’s expenses when the seal came off No. 16. The copyist who had cast it up was Nell Pike.",
          opening,
          "Three times Miss Pike has asked the city for work. Three times she has lacked a gentleman to put in a word for her. Tonight she gives us leave to print her standing.",
          "First, Nell Pike. Thirty-first, Miss Reed’s own secretary."
        ];
        angles.lark.body = [
          "We asked the candidates for night clerk to send a doctor to the Old Mint. Only Kit Lark sent one straight to the new ropewalk. The hands there still go to work under the old name.",
          opening,
          "Lark has kept the Blue Room desk eleven years. He came last in spelling and failed Miss Reed’s examination.",
          "At the ropewalk gate we took out a watch. Eight minutes went by between the arrival of Lark’s doctor and that of the doctor sent by the best scholar."
        ];
        break;

      case 4:
        angles.charter.body = [
          opening,
          middle,
          "We invite the aldermen to stand at the east steps with a watch. A quarter of an hour is a very short time in a council meeting. It is quite long enough to lose the light and a front tooth.",
          closing
        ];
        angles.meters.body = [
          "Take a pencil to the kitchen wall and put down forty-eight cents against next year’s gas. At the full rate allowed in the new charter a householder would pay nine dollars and sixty cents in the twenty years.",
          opening,
          "Bellweather Gas asks leave to add four cents a month to each household meter. We multiplied by the number in use today. The proceeds would light the bridge seven times over.",
          "There is indeed no charge in the mayor’s letter to the city. The company proposes to call at the houses separately."
        ];
        angles.winter.body = [
          "A bookbinder coming off the late shift can spend two cents on the tram or go home over the bridge. We tried the walk. It took both hands to find the first step.",
          opening,
          "The binders took us over on foot. Their union has in writing an offer to let the city hire lamps for one winter. The company’s four cents a month on every household meter would pay for the light seven times over.",
          "Hire the lamps. Come spring the council can walk across in daylight and consider at leisure who shall have the sole right to lay pipe for twenty years."
        ];
        break;

      case 5:
        angles.ink.body = [
          opening,
          middle,
          "The station agent has kept the wrappings. Forty parcels came off the train, a thousand sheets to a parcel. It is a handsome order for a printer.",
          "We have Miss Reed’s name in letters an inch high. We should be obliged to the gentleman who settled the account for his, in any size he pleases."
        ];
        angles.inland.body = [
          "We took the freight receipt for the scarlet bills to the printer. He has been paid to the last cent. His customer was Inland Gas.",
          opening,
          "The company is waiting for the day the Bellweather Gas charter runs out. It wants leave to open the streets and put down its own mains.",
          "Forty thousand sheets bear Clara Reed’s name. The receipt carries no order from her. It tells us what company can afford to recommend her so warmly."
        ];
        angles.refusal.body = [
          "A week before the train brought forty thousand appeals for her election, Clara Reed sat down to write a refusal. The copy is in her letter book. Inland Gas has supplied her with a signed reply.",
          opening,
          "We print the exchange beside the freight receipt. Inland offered to do the printing at its expense. Miss Reed declined and insisted that any concern wishing to lay gas pipe must bid in public.",
          "The printer confirms that Inland paid in full. The company might have saved forty thousand sheets of paper by taking heed of one."
        ];
        break;

      case 6:
        angles.chair.body = [
          opening,
          middle,
          "Our artist has allowed each elector a chin and Mr. Moss a single razor. Miss Reed’s lawyers mean to have the whole company off the roll.",
          closing
        ];
        angles.nine.body = [
          "The burial book and the election roll agree upon nine names and differ considerably as to what the gentlemen were doing in August.",
          opening,
          "We print the dates in pairs. In each case a burial last spring is followed by a fresh declaration in August. One fine flowing hand has signed for all nine.",
          "The registrar will take a challenge confined to these entries. We ask Miss Reed’s lawyers to stop there. A travelling man is quite entitled to take his letters at a barber’s."
        ];
        angles.hands.body = [
          "We took the first tram to the yards and asked the track gang for a sight of their mail. Sixty-one men showed us envelopes addressed to them in the care of Abel Moss, barber.",
          opening,
          "The law allows a travelling hand to register where he gets his letters. To go to court on Monday to swear to the address would cost each of these men a day’s pay.",
          "The judge is willing to hear them on oath at the yards if application is made today. We make it here. The first tram runs both ways."
        ];
        break;

      case 7: {
        // CityHall gives the pledge positive welfare only with the elected collector.
        const funded = angles.pledge.care > 0;
        angles.key.body = [
          "A man in the gallery of the opera house calls out to ask how late the Blue Room will keep open on election night. Mayor Vale says that depends entirely upon the returns.",
          opening,
          middle,
          closing
        ];
        angles.pledge.body = [
          "We put the question of closing the Blue Room to the people who keep it open. There are six places on the night duty list. We have a signature against every one.",
          "At the opera house Vale has been exhibiting the key he proposes to turn on election night if beaten. " + opening,
          funded
            ? "The sweepers’ elected collector has secured a winter’s pay for the clerks out of the union reserve. The men who once passed a hat can now meet a payroll."
            : "The six offer to take their turns for fourteen nights under either mayor without drawing a cent. The city has a fortnight in which to find their wages.",
          funded
            ? "His Worship may have the key in his waistcoat. The sweepers have the one that fits the cash box."
            : "We are obliged to the six for answering His Worship. We wish the expense of the answer fell a little nearer the opera house."
        ];
        angles.compact.body = [
          "We pulled Miss Reed’s new bell after office hours. A splendid peal came through the locked door at City Hall. We went across the square to find somebody to answer it.",
          "Mayor Vale was on the opera stage with the Blue Room key in his hand. " + opening,
          funded
            ? "The six night clerks had signed to stay. The sweepers’ collector had secured their wages from the union reserve. We carried the list to Miss Reed, who offered a room and a keeper’s pay."
            : "The six night clerks offered a fortnight’s work for nothing. We took their names across the square to Miss Reed, who offered a room and a keeper’s pay.",
          "The agreement now bears two more names. Vale undertakes to furnish the trained hands and Reed the room at City Hall. Both stand surety for the clerks’ wages through March, whichever way the vote goes."
        ];
        break;
      }

      case 8:
        angles.independent.body = [
          opening,
          middle,
          closing,
          "We have put it back in the case. A voter at the wrong schoolhouse can make very little use of our opinion of the candidates. We give him the direction of the right one."
        ];
        angles.reed.body = [
          "Clara Reed has signed an order opening the city books to inspection. A candidate for the night desk must work a sum and then show that he can get a doctor to the right door.",
          middle,
          "The vote in the office cigar box stood at two R’s, two V’s and a brass button. " + angles.reed.body[1],
          angles.reed.body[2]
        ];
        angles.vale.body = [
          "We asked Gideon Vale who ought to know that a woman had sent for a midwife in the night. He has put his answer in writing. Mrs. Finch alone is to keep the book of calls.",
          middle,
          "Our cigar box held two R’s, two V’s and a brass button. " + angles.vale.body[1],
          angles.vale.body[2]
        ];
        break;
    }
  }

  window.CampaignCopy = { revise };
})();
