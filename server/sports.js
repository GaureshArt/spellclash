import { tagDifficulty } from './difficulty.js'

// The first choice is correct. The duel deck shuffles the options.
const bank = {
  'Sports legends': `
Which sport is played at the Ryder Cup?|Golf|Squash|Tennis|Polo
Which sport made Serena Williams famous?|Tennis|Swimming|Badminton|Gymnastics
Which NBA team did Michael Jordan lead to six championships?|Chicago Bulls|Boston Celtics|Miami Heat|New York Knicks
Which nation did Lionel Messi captain to the 2022 World Cup title?|Argentina|Brazil|Spain|Portugal
Which country did Sachin Tendulkar represent in cricket?|India|Pakistan|Sri Lanka|England
Which sport is associated with Muhammad Ali?|Boxing|Wrestling|Judo|Fencing
Which country did sprinter Usain Bolt represent?|Jamaica|Canada|Kenya|USA
Which sport brought Michael Phelps his Olympic medals?|Swimming|Rowing|Diving|Cycling
Which Brazilian football legend won three men's World Cups as a player?|Pelé|Ronaldo|Ronaldinho|Kaká
Which sport is Simone Biles known for?|Gymnastics|Volleyball|Diving|Figure skating
Which Indian athlete won Olympic gold in the men's javelin at Tokyo 2020?|Neeraj Chopra|Abhinav Bindra|Milkha Singh|Bajrang Punia`,
  Football: `
How many players start on one side in a full association football match?|11|9|10|12
Which card sends a football player off the pitch?|Red|Yellow|Blue|Green
How long is a standard professional football match before added or extra time?|90 minutes|60 minutes|80 minutes|100 minutes
Which player can usually handle the ball inside their own penalty area?|Goalkeeper|Striker|Centre-back|Winger
What is scoring three goals in one match called?|Hat-trick|Brace|Treble fault|Clean sheet
Which restart follows a goal in football?|Kick-off|Throw-in|Free kick|Corner kick
Which competition is contested by national football teams?|FIFA World Cup|Premier League|La Liga|Serie A
What does keeping a clean sheet mean?|Conceding no goals|Receiving no cards|Scoring twice|Winning on penalties`,
  Cricket: `
How many legal deliveries make up a standard cricket over?|6|4|5|8
How many runs is a century worth?|100|50|150|200
How many stumps form one wicket?|3|2|4|5
What is a batter's score of zero called?|Duck|Eagle|Birdie|Love
How many overs per side are scheduled in a full T20 innings?|20|10|40|50
What does LBW stand for?|Leg before wicket|Long ball wide|Left bat wicket|Leg behind wicket
What does a batter score by hitting the ball over the boundary without bouncing?|6 runs|4 runs|3 runs|5 runs
Which two teams compete for the Ashes?|England and Australia|India and Pakistan|New Zealand and Australia|England and South Africa`,
  'Court sports': `
How many points is a successful basketball free throw worth?|1|2|3|4
How many players per team are on court in standard basketball?|5|4|6|7
What is bouncing a basketball while moving called?|Dribbling|Serving|Volleying|Heading
What is zero called in tennis?|Love|Deuce|Break|Ace
What is the score of 40–40 called in tennis?|Deuce|Tie-break|Advantage|Love
On which surface is Wimbledon played?|Grass|Clay|Carpet|Hard court
What do badminton players hit across the net?|Shuttlecock|Puck|Baseball|Squash ball
How many players per side start on court in indoor volleyball?|6|5|7|8
How many points does a basketball shot from beyond the arc earn?|3|1|2|4
Which Grand Slam tennis tournament is played on clay?|French Open|Australian Open|Wimbledon|US Open`,
  'Track and field': `
What do runners pass to teammates in a relay?|Baton|Disc|Flag|Ribbon
How long is one lap of a standard outdoor athletics track in lane one?|400 metres|200 metres|500 metres|800 metres
Which event involves throwing a spear-like implement?|Javelin|Shot put|Hammer throw|Discus
Which event uses a flexible pole to clear a bar?|Pole vault|High jump|Triple jump|Long jump
How many events make up a decathlon?|10|7|8|12
What is the official distance of a marathon?|42.195 km|40 km|41.5 km|45 km
Which event features a hop, a step and a jump?|Triple jump|Long jump|Pole vault|High jump
Which implement is a heavy metal ball pushed from the shoulder?|Shot|Javelin|Discus|Baton`,
  'Sports equipment': `
Which sport uses a pommel horse?|Gymnastics|Equestrian jumping|Volleyball|Cycling
Which sport uses a puck on ice?|Ice hockey|Curling|Ski jumping|Speed skating
Which sport uses a bow and arrows?|Archery|Fencing|Rowing|Polo
Which club is typically used to roll a golf ball on the green?|Putter|Driver|Sand wedge|Fairway wood
Which sport uses a foil, épée or sabre?|Fencing|Lacrosse|Polo|Squash
Which sport uses a cue to pot red and coloured balls?|Snooker|Bowling|Table tennis|Croquet
In which sport does a catcher wear a mitt behind home plate?|Baseball|Handball|Rugby|Basketball
What do rowers use to propel their boat?|Oars|Clubs|Poles|Skis
Which sport involves sweeping ice in front of a moving stone?|Curling|Ice hockey|Skeleton|Bobsleigh`,
}

export const sportsQuestions = tagDifficulty(
  Object.entries(bank).flatMap(([category, rows]) =>
    rows
      .trim()
      .split('\n')
      .map((row) => {
        const [prompt, ...choices] = row.split('|')
        return { category, prompt, choices }
      })
  )
)
