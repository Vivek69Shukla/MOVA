// Curated Hindi-language releases. Dates are release years, not streaming availability.
const releases: Record<number, string[]> = {
  2005: ['Black', 'Bunty Aur Babli', 'Parineeta', 'Iqbal', 'Waqt: The Race Against Time', 'Sarkar', 'Garam Masala', 'No Entry', 'Page 3', 'Bluffmaster!'],
  2006: ['Rang De Basanti', 'Lage Raho Munna Bhai', 'Khosla Ka Ghosla!', 'Omkara', 'Don', 'Dhoom 2', 'Fanaa', 'Gangster', 'Vivah', 'Taxi No. 9211'],
  2007: ['Taare Zameen Par', 'Chak De! India', 'Jab We Met', 'Om Shanti Om', 'Guru', 'Bhool Bhulaiyaa', 'Namastey London', 'Johnny Gaddaar', 'Dhamaal', 'Bheja Fry'],
  2008: ['Jodhaa Akbar', 'Rock On!!', 'Jaane Tu... Ya Jaane Na', 'A Wednesday!', 'Ghajini', 'Rab Ne Bana Di Jodi', 'Dostana', 'Fashion', 'Welcome to Sajjanpur', 'Aamir'],
  2009: ['3 Idiots', 'Dev.D', 'Kaminey', 'Wake Up Sid', 'Love Aaj Kal', 'Paa', 'Luck by Chance', 'Rocket Singh: Salesman of the Year', 'New York', 'Delhi-6'],
  2010: ['Udaan', 'Ishqiya', 'Band Baaja Baaraat', 'Dabangg', 'Peepli Live', 'Once Upon a Time in Mumbaai', 'Do Dooni Chaar', 'Phas Gaye Re Obama', 'Tere Bin Laden', 'Guzaarish'],
  2011: ['Zindagi Na Milegi Dobara', 'Rockstar', 'The Dirty Picture', 'No One Killed Jessica', 'Shor in the City', 'Tanu Weds Manu', 'Pyaar Ka Punchnama', 'Force', 'Saheb, Biwi Aur Gangster', 'Stanley Ka Dabba'],
  2012: ['Barfi!', 'Gangs of Wasseypur – Part 1', 'Gangs of Wasseypur – Part 2', 'English Vinglish', 'Vicky Donor', 'Paan Singh Tomar', 'Talaash: The Answer Lies Within', 'Ishaqzaade', 'Agneepath', 'Ek Tha Tiger'],
  2013: ['The Lunchbox', 'Lootera', 'Kai Po Che!', 'Yeh Jawaani Hai Deewani', 'Raanjhanaa', 'Bhaag Milkha Bhaag', 'Madras Cafe', 'Special 26', 'Fukrey', 'Shuddh Desi Romance'],
  2014: ['Queen', 'Haider', 'PK', 'Highway', 'Ankhon Dekhi', 'Mardaani', 'Hasee Toh Phasee', 'Humpty Sharma Ki Dulhania', 'Dedh Ishqiya', 'Mary Kom'],
  2015: ['Bajrangi Bhaijaan', 'Piku', 'Masaan', 'Badlapur', 'Talvar', 'Dum Laga Ke Haisha', 'Tanu Weds Manu Returns', 'Dil Dhadakne Do', 'Tamasha', 'Bajirao Mastani'],
  2016: ['Dangal', 'Pink', 'Kapoor & Sons', 'Neerja', 'Udta Punjab', 'Dear Zindagi', 'Aligarh', 'Nil Battey Sannata', 'Raman Raghav 2.0', 'Airlift'],
  2017: ['Hindi Medium', 'Newton', 'Bareilly Ki Barfi', 'Shubh Mangal Saavdhan', 'Secret Superstar', 'Trapped', 'Lipstick Under My Burkha', 'Tumhari Sulu', 'Jagga Jasoos', 'Qarib Qarib Singlle'],
  2018: ['Andhadhun', 'Tumbbad', 'Stree', 'Badhaai Ho', 'Raazi', 'October', 'Mulk', 'Mukkabaaz', 'Padmaavat', 'Sui Dhaaga'],
  2019: ['Gully Boy', 'Article 15', 'Chhichhore', 'Bala', 'Sonchiriya', 'Uri: The Surgical Strike', 'Kesari', 'Mard Ko Dard Nahi Hota', 'Photograph', 'Mission Mangal'],
  2020: ['Thappad', 'Ludo', 'Gulabo Sitabo', 'AK vs AK', 'Chhalaang', 'Gunjan Saxena: The Kargil Girl', 'Shakuntala Devi', 'Bulbbul', 'Serious Men', 'Lootcase'],
  2021: ['Sardar Udham', 'Shershaah', '83', 'Pagglait', 'Ajeeb Daastaans', 'Ramprasad Ki Tehrvi', 'Mimi', 'Sherni', 'Chandigarh Kare Aashiqui', 'Dhamaka'],
  2022: ['Gangubai Kathiawadi', 'Monica, O My Darling', 'Badhaai Do', 'Qala', 'Darlings', 'Jhund', 'Bhediya', 'Drishyam 2', 'An Action Hero', 'Brahmāstra: Part One – Shiva'],
  2023: ['12th Fail', 'Jawan', 'Pathaan', 'Rocky Aur Rani Kii Prem Kahaani', 'OMG 2', 'Kathal', 'Sam Bahadur', 'Mrs. Chatterjee vs Norway', 'Gulmohar', 'Satyaprem Ki Katha'],
  2024: ['Laapataa Ladies', 'Stree 2', 'Crew', 'Madgaon Express', 'Chandu Champion', 'Amar Singh Chamkila', 'Munjya', 'Srikanth', 'Fighter', 'Article 370'],
}

const details: Record<string, { genres: string; overview: string; cast: string[] }> = {
  'Laapataa Ladies': { genres: 'Comedy, Drama', overview: 'Two young brides are accidentally swapped during a train journey, sending their lives in unexpected directions.', cast: ['Nitanshi Goel', 'Pratibha Ranta', 'Sparsh Shrivastava', 'Ravi Kishan'] },
  'Crew': { genres: 'Comedy, Crime', overview: 'Three flight attendants facing money troubles stumble into a gold-smuggling scheme.', cast: ['Tabu', 'Kareena Kapoor Khan', 'Kriti Sanon'] },
  'Amar Singh Chamkila': { genres: 'Music, Biography', overview: 'A Punjabi singer rises to fame alongside Amarjot, drawing devoted fans and fierce criticism.', cast: ['Diljit Dosanjh', 'Parineeti Chopra'] },
  '12th Fail': { genres: 'Drama, Biography', overview: 'A student from a rural village starts over after failing an exam and sets his sights on the civil service.', cast: ['Vikrant Massey', 'Medha Shankr'] },
  'Jawan': { genres: 'Action, Thriller', overview: 'A vigilante carries out a series of high-profile operations to expose corruption.', cast: ['Shah Rukh Khan', 'Nayanthara', 'Vijay Sethupathi'] },
  'Andhadhun': { genres: 'Crime, Thriller', overview: 'A pianist pretending to be blind gets caught up in the aftermath of a murder.', cast: ['Ayushmann Khurrana', 'Tabu', 'Radhika Apte'] },
  'Stree': { genres: 'Horror, Comedy', overview: 'A tailor and his friends try to uncover why a ghost is making men disappear from their town.', cast: ['Rajkummar Rao', 'Shraddha Kapoor', 'Pankaj Tripathi'] },
  'Dangal': { genres: 'Drama, Sport', overview: 'A former wrestler trains his daughters to compete in a sport that rarely welcomed girls.', cast: ['Aamir Khan', 'Fatima Sana Shaikh', 'Sanya Malhotra', 'Sakshi Tanwar'] },
  'Queen': { genres: 'Comedy, Drama', overview: 'After her wedding falls through, a woman from Delhi takes her honeymoon trip to Europe alone.', cast: ['Kangana Ranaut', 'Rajkummar Rao', 'Lisa Haydon'] },
  'The Lunchbox': { genres: 'Romance, Drama', overview: 'A lunchbox delivered to the wrong office begins a correspondence between two strangers in Mumbai.', cast: ['Irrfan Khan', 'Nimrat Kaur', 'Nawazuddin Siddiqui'] },
  '3 Idiots': { genres: 'Comedy, Drama', overview: 'Two friends recall their days at engineering college as they search for a missing classmate.', cast: ['Aamir Khan', 'R. Madhavan', 'Sharman Joshi', 'Kareena Kapoor Khan'] },
  'Jab We Met': { genres: 'Romance, Comedy', overview: 'A chance encounter on a train sends a heartbroken businessman and an impulsive traveler on an unexpected road trip.', cast: ['Kareena Kapoor Khan', 'Shahid Kapoor'] },
}

export const hindiReleases = Object.entries(releases).reverse().flatMap(([year, titles]) =>
  titles.map(title => ({ title, year, ...details[title] })),
)
