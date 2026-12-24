const crypto = require('crypto');
const mongoose = require('mongoose');
const Timeslot = require('./models/Timeslot');
const Instructor = require('./models/Instructor');
const Course = require('./models/Course');
const Room = require('./models/Room');
const Section = require('./models/Section');
const Schedule = require('./models/Schedule');

// The same name always gives the same id, so loading the data twice never makes copies.
const idFor = (kind, name) =>
  new mongoose.Types.ObjectId(crypto.createHash('sha256').update(`${kind}:${name}`).digest('hex').slice(0, 24));

const slotTimes = [
  ['08:00', '09:30'],
  ['09:40', '11:10'],
  ['11:20', '12:50'],
  ['13:00', '14:30'],
  ['14:40', '16:10'],
  ['16:20', '17:50'],
  ['18:00', '19:30'] // Club slot
];

const timeslots = ['ST', 'MW', 'RA'].flatMap((dayPattern) =>
  slotTimes.map(([startTime, endTime], index) => {
    const code = `${dayPattern}${index + 1}`;
    return { _id: idFor('timeslot', code), code, dayPattern, startTime, endTime };
  })
);

const instructors = [
  { name: 'Dr. Smith', email: 'smith@univ.edu', type: 'FACULTY' },
  { name: 'Prof. Johnson', email: 'johnson@univ.edu', type: 'FACULTY' },
  { name: 'Dr. Lee', email: 'lee@univ.edu', type: 'FACULTY' },
  { name: 'Prof. Garcia', email: 'garcia@univ.edu', type: 'FACULTY' },
  // Clubs book rooms the same way instructors do
  { name: 'Computer Club', email: 'cc@univ.edu', type: 'CLUB' },
  { name: 'Debating Club', email: 'dc@univ.edu', type: 'CLUB' },
  { name: 'Cultural Club', email: 'cultural@univ.edu', type: 'CLUB' }
].map((instructor) => ({ _id: idFor('instructor', instructor.name), availability: '', ...instructor }));

const courses = [
  { code: 'CSE101', name: 'Intro to CS', type: 'THEORY' },
  { code: 'CSE101L', name: 'Intro to CS Lab', type: 'LAB' },
  { code: 'CSE225', name: 'Data Structures', type: 'THEORY' },
  { code: 'CSE225L', name: 'Data Structures Lab', type: 'LAB' },
  { code: 'CSE311', name: 'Database Systems', type: 'THEORY' },
  { code: 'MAT120', name: 'Calculus I', type: 'THEORY' },
  { code: 'CLUB_MTG', name: 'General Meeting', type: 'CLUB' },
  { code: 'WORKSHOP', name: 'Tech Workshop', type: 'CLUB' }
].map((course) => ({ _id: idFor('course', course.code), ...course }));

const rooms = [
  { roomNumber: 'NAC201', capacity: 40, type: 'THEORY' },
  { roomNumber: 'NAC202', capacity: 40, type: 'THEORY' },
  { roomNumber: 'NAC305', capacity: 60, type: 'THEORY' },
  { roomNumber: 'LAB1', capacity: 30, type: 'LAB' },
  { roomNumber: 'LAB2', capacity: 30, type: 'LAB' }
].map((room) => ({ _id: idFor('room', room.roomNumber), ...room }));

const sections = courses.flatMap((course) => {
  const names = course.type === 'CLUB' ? ['Main Session'] : ['1', '2'];
  return names.map((sectionNumber) => ({
    _id: idFor('section', `${course.code}-${sectionNumber}`),
    courseId: course._id,
    sectionNumber
  }));
});

const schedules = [
  ['CSE101', '1', 'Dr. Smith', 'NAC201', 'ST1'],
  ['CSE101', '2', 'Dr. Smith', 'NAC201', 'MW2'],
  ['CSE101L', '1', 'Dr. Lee', 'LAB1', 'RA1'],
  ['CSE225', '1', 'Prof. Johnson', 'NAC202', 'ST1'],
  ['CSE225', '2', 'Prof. Johnson', 'NAC202', 'MW3'],
  ['CSE225L', '1', 'Dr. Lee', 'LAB2', 'ST4'],
  ['CSE311', '1', 'Prof. Garcia', 'NAC305', 'MW2'],
  ['MAT120', '1', 'Prof. Garcia', 'NAC201', 'RA3'],
  ['WORKSHOP', 'Main Session', 'Computer Club', 'LAB1', 'ST7'],
  ['CLUB_MTG', 'Main Session', 'Debating Club', 'NAC305', 'MW7']
].map(([course, section, instructor, room, timeslot]) => ({
  _id: idFor('schedule', `${course}-${section}-${timeslot}`),
  courseId: idFor('course', course),
  sectionId: idFor('section', `${course}-${section}`),
  instructorId: idFor('instructor', instructor),
  roomId: idFor('room', room),
  timeslotId: idFor('timeslot', timeslot)
}));

/**
 * Make every collection match the sample data: remove anything else, and put
 * back anything that was changed or deleted.
 */
const restoreSampleData = async () => {
  const samples = [
    [Timeslot, timeslots],
    [Instructor, instructors],
    [Course, courses],
    [Room, rooms],
    [Section, sections],
    [Schedule, schedules]
  ];
  for (const [Model, records] of samples) {
    await Model.deleteMany({ _id: { $nin: records.map((record) => record._id) } });
    await Model.bulkWrite(
      records.map(({ _id, ...fields }) => ({
        updateOne: { filter: { _id }, update: { $set: fields }, upsert: true }
      }))
    );
  }
};

module.exports = { restoreSampleData };
