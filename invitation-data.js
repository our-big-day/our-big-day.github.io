/**
 * ============================================================================
 *  PARTH & DARSHINI | E-WEDDING INVITATION CONFIGURATION (V2)
 * ============================================================================
 */
window.DEFAULT_INVITATION_DATA = {
  mantra: "|| Shree Ganeshaya Namah ||",
  prelude: "Together with our families",
  dateRangeShort: "Feb 10–11, 2027",
  dateRangeLong: "10 – 11 February 2027 • Gujarat, India",
  locationSummary: "Zanda & Bayad, Gujarat",
  groom: {
    firstName: "Parth",
    fullName: "Parth",
    relationLabel: "Beloved Son of",
    parents: "Ashokkumar Patel & Sangita Patel",
    grandparents: "Grandson of Shankarlal Patel & Shantaben Patel",
    hometown: "Zanda, Kapadvanj, Gujarat"
  },
  bride: {
    firstName: "Darshini",
    fullName: "Darshini",
    relationLabel: "Beloved Daughter of",
    parents: "Kalpeshkumar Patel & Neha Patel",
    grandparents: "Granddaughter of Parsotamdas Patel & Shantaben Patel",
    hometown: "Choila, Gujarat, India"
  },
  inviteLine: "joyfully invite you to celebrate the auspicious beginning of our forever",
  couplePhoto: "assets/couple-portrait.jpg",
  coupleCaption: "The hands that once held ours now bless the ones we hold forever.",
  weddingDateISO: "2027-02-10T08:00:00+05:30",
  closingLine: "Your presence and blessings mean the world to us",
  rsvp: {
    enabled: true,
    cardLabel: "Parth Side",
    whatsappNumber: "", // Optional: country code + digits, no +
    webhookUrl: "https://script.google.com/macros/s/AKfycbxTNXv-LIH5F8P0XWduaLTmvEX6SLCJtRJFCdnDYIMDQ74eTO8UAP4jHCR3ugON7Jw-MA/exec",
    deadline: "Kindly RSVP by January 15, 2027",
    note: "Please let us know which celebrations you will grace with your presence.",
    options: [
      "Both Days (Feb 10 & Feb 11)",
      "Day 1 Only (Feb 10, Zanda)",
      "Day 2 Only (Feb 11, Hotel Vrundavan)",
      "Sending Blessings from Afar"
    ]
  },
  venues: [
    {
      id: "zanda",
      badge: "Day 1 • Feb 10, 2027",
      name: "Family Residence, Zanda",
      address: "Zanda, Kapadvanj, Gujarat 387650, India",
      eventsSummary: "Ganesh Sthapana, Mameru Puja, Haldi & Garba",
      mapQuery: "Zanda, Kapadvanj, Gujarat 387650, India",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Zanda+Kapadvanj+Gujarat+387650+India",
      appleMapsUrl: "https://maps.apple.com/?q=Zanda+Kapadvanj+Gujarat+387650+India",
      parkingNote: "Warm traditional hospitality awaits at our ancestral home."
    },
    {
      id: "vrundavan",
      badge: "Day 2 • Feb 11, 2027",
      name: "Hotel Vrundavan, Bayad",
      address: "Hotel Vrundavan, Bayad, Gujarat, India",
      eventsSummary: "Wedding Ceremony (9:00 AM)",
      mapQuery: "Hotel Vrundavan, Bayad, Gujarat, India",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Hotel+Vrundavan+Bayad+Gujarat+India",
      appleMapsUrl: "https://maps.apple.com/?q=Hotel+Vrundavan+Bayad+Gujarat+India",
      parkingNote: "Valet & guest parking available at the hotel entrance."
    }
  ],
  days: [
    {
      id: "day1",
      shortTitle: "Day 1",
      tabLabel: "Feb 10 · Rituals",
      dateDisplay: "10 FEBRUARY 2027",
      dayOfWeek: "Wednesday",
      venueId: "zanda",
      shortVenue: "Zanda, Gujarat, India",
      fullVenue: "Zanda, Kapadvanj, Gujarat 387650, India",
      coverSummary: "Ganesh Sthapana, Haldi & Garba",
      events: [
        {
          time: "8:00 AM",
          startISO: "2027-02-10T08:00:00+05:30",
          durationMin: 120,
          title: "Ganesh Sthapana",
          icon: "ganesha",
          attire: "Traditional Morning Wear",
          description: "Invoking Lord Ganesha's divine blessings for an auspicious beginning."
        },
        {
          time: "11:00 AM",
          startISO: "2027-02-10T11:00:00+05:30",
          durationMin: 120,
          title: "Mameru Puja",
          icon: "kalash",
          attire: "Festive Ethnic",
          description: "Joyous maternal family blessings, rituals, and heartfelt gifts."
        },
        {
          time: "5:00 PM",
          startISO: "2027-02-10T17:00:00+05:30",
          durationMin: 120,
          title: "Haldi",
          icon: "haldi",
          attire: "Shades of Yellow & Ivory",
          description: "Sacred turmeric blessings filled with laughter, marigolds, and music."
        },
        {
          time: "8:00 PM",
          startISO: "2027-02-10T20:00:00+05:30",
          durationMin: 180,
          title: "Garba",
          icon: "garba",
          attire: "Chaniya Choli & Kediyu",
          description: "An evening of swirling rhythms, dandiya beats, and festive celebration."
        }
      ]
    },
    {
      id: "day2",
      shortTitle: "Day 2",
      tabLabel: "Feb 11 · Wedding",
      dateDisplay: "11 FEBRUARY 2027",
      dayOfWeek: "Thursday",
      venueId: "vrundavan",
      shortVenue: "Hotel Vrundavan, Bayad",
      fullVenue: "Hotel Vrundavan, Bayad, Gujarat, India",
      coverSummary: "Wedding Ceremony",
      events: [
        {
          time: "9:00 AM",
          startISO: "2027-02-11T09:00:00+05:30",
          durationMin: 180,
          title: "Wedding Ceremony",
          icon: "mandap",
          attire: "Royal Traditional Indian",
          description: "Sacred Saat Phere under the mandap as two souls unite as one."
        }
      ]
    }
  ]
};
