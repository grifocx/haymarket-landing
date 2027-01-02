export interface Review {
  id: string;
  name: string;
  date: string;
  text: string;
  rating: number;
}

export const reviews: Review[] = [
  {
    id: '1',
    name: 'Tony Atala',
    date: 'December 19, 2026',
    text: "Very professional and pleasant team. Scott was great help, and beat the schedules delivery of my granddaughter’s bike",
    rating: 5,
  },
  {
    id: '2',
    name: 'D.P.',
    date: 'November 25, 2026',
    text: "Great customer service and relationship! Well mannered and very pleasant to associate with! Great turnaround time with the service! I’ve taken my son’s bike there multiple times now and each time has been the same! Thank you very much to the entire shop team! Best, Dave P",
    rating: 5,
  },
  {
    id: '3',
    name: 'M.C.',
    date: 'November 23, 2026',
    text: "very knowledgable staff and had the bike we were looking for.",
    rating: 5,
  },
  {
    id: '4',
    name: 'C.G.',
    date: 'November 14, 2026',
    text: "We took a bike in with a flat tire and they changed out the inner tube while we waited. We were in and out in about 15 minutes. Appreciate the quick service.",
    rating: 5,
  },
  {
    id: '5',
    name: 'Mariette Vanderzon',
    date: 'November 13, 2026',
    text: "Haymarket Bicycles' mechanics talks to me at my level of bike and gear knowledge. My bike is like new when I picked it up after they service it. Both of these Haymarket Bicycle Service qualities are high value to me.",
    rating: 5,
  },
  {
    id: '6',
    name: 'David Pierce',
    date: 'November 13, 2026',
    text: "First time customer. My son and I walked out of there happy to have given our business to a local guy. Jared(owner) had a wealth of knowledge and more importantly wasn’t pushy. I walked out of there very pleased with buying a good product and excited to go tear up some trails with my son !",
    rating: 5,
  },
  {
    id: '7',
    name: 'Nick Riccardella',
    date: 'November 4, 2026',
    text: "The staff is friendly and transparent about services and costs. Have been a customer for years and they always do a great job!",
    rating: 5,
  },
  {
    id: '8',
    name: 'Mike Locke',
    date: 'November 1, 2026',
    text: "The people here are cyclists, but not of the snooty variety. They are genuinely excited about bikes and do good work on all the bikes I bring in for service. Prices might not be 'cheap', but they are very fair. They sell quality bikes and bike stuff. The owner does a ton of nice things for the community, helping to spread the joy of cycling.",
    rating: 5,
  },
  {
    id: '9',
    name: 'Leigh Broady',
    date: 'October 24, 2026',
    text: "Up front honest prices. Ease, super polite and awesome staff. Explained everything to me.",
    rating: 5,
  },
  {
    id: '10',
    name: 'Scott Weaver',
    date: 'October 18, 2026',
    text: "Friendly service that fixed my maintenance issues. Plus helping unload and load my trike off/on my truck.",
    rating: 5,
  },
];

export const totalReviewCount = 1207;
