// ---------------------------------------------------------------
// Employee Performance Scoring Criteria
// ---------------------------------------------------------------
// 1) Attendance Score (out of 10)
//    Each recorded working day earns points:
//      Present = 1, Late = 0.75, Half-Day = 0.5, Absent = 0
//    Approved leave ("On Leave") days are NOT counted against the employee.
//    Attendance Score = (points earned / days counted) x 10
//
// 2) Multi-Skill Score (out of 10)
//    a) Proficiency marks (max 8):
//         Beginner = 1 pt, Intermediate = 2 pts, Expert = 3 pts
//         Proficiency marks = min(total pts, 9) / 9 x 8
//    b) Multi-skill bonus (max 2):
//         +1 mark for every extra skill category beyond the first
//    Skill Score = proficiency marks + bonus (capped at 10)
//
// 3) Overall Score (out of 10)
//    Overall = Attendance x attendanceWeight + Skill x skillWeight
//    (default weights: 60% attendance, 40% skill)
//
// 4) Rating
//    9.0+  Outstanding (5 stars)   7.5+ Very Good (4 stars)
//    6.0+  Good (3 stars)          4.0+ Needs Improvement (2 stars)
//    below Poor (1 star)
// ---------------------------------------------------------------

const ATTENDANCE_POINTS = { Present: 1, Late: 0.75, 'Half-Day': 0.5, Absent: 0 };
const PROFICIENCY_POINTS = { Beginner: 1, Intermediate: 2, Expert: 3 };
const MAX_PROFICIENCY_POINTS = 9;
const PROFICIENCY_MARKS = 8;
const MAX_BONUS = 2;

const RATING_BANDS = [
  { min: 9, label: 'Outstanding', stars: 5 },
  { min: 7.5, label: 'Very Good', stars: 4 },
  { min: 6, label: 'Good', stars: 3 },
  { min: 4, label: 'Needs Improvement', stars: 2 },
  { min: 0, label: 'Poor', stars: 1 }
];

const round1 = (n) => Math.round(n * 10) / 10;

const calcAttendanceScore = (records) => {
  const counts = { Present: 0, Late: 0, 'Half-Day': 0, Absent: 0, 'On Leave': 0 };
  records.forEach((r) => {
    if (counts[r.status] !== undefined) counts[r.status]++;
  });

  const daysCounted = counts.Present + counts.Late + counts['Half-Day'] + counts.Absent;
  const pointsEarned =
    counts.Present * ATTENDANCE_POINTS.Present +
    counts.Late * ATTENDANCE_POINTS.Late +
    counts['Half-Day'] * ATTENDANCE_POINTS['Half-Day'];

  const score = daysCounted > 0 ? round1((pointsEarned / daysCounted) * 10) : 0;

  return {
    score,
    daysCounted,
    pointsEarned: round1(pointsEarned),
    present: counts.Present,
    late: counts.Late,
    halfDay: counts['Half-Day'],
    absent: counts.Absent,
    onLeave: counts['On Leave'],
    attendancePercent: daysCounted > 0
      ? Math.round(((counts.Present + counts.Late + counts['Half-Day']) / daysCounted) * 100)
      : 0
  };
};

const calcSkillScore = (skills = []) => {
  const totalPoints = skills.reduce((sum, s) => sum + (PROFICIENCY_POINTS[s.proficiency] || 0), 0);
  const categories = [...new Set(skills.map((s) => s.category || 'General'))];

  const proficiencyMarks = (Math.min(totalPoints, MAX_PROFICIENCY_POINTS) / MAX_PROFICIENCY_POINTS) * PROFICIENCY_MARKS;
  const bonus = Math.min(MAX_BONUS, Math.max(0, categories.length - 1));
  const score = round1(Math.min(10, proficiencyMarks + bonus));

  return {
    score,
    totalSkills: skills.length,
    expert: skills.filter((s) => s.proficiency === 'Expert').length,
    intermediate: skills.filter((s) => s.proficiency === 'Intermediate').length,
    beginner: skills.filter((s) => s.proficiency === 'Beginner').length,
    proficiencyPoints: totalPoints,
    proficiencyMarks: round1(proficiencyMarks),
    categories,
    bonus
  };
};

const getRating = (score) => RATING_BANDS.find((b) => score >= b.min) || RATING_BANDS[RATING_BANDS.length - 1];

// Planning remarks so the report is actionable
const getRemarks = (att, skill) => {
  const remarks = [];
  if (att.daysCounted === 0) remarks.push('No attendance records in this period');
  else if (att.score < 6) remarks.push('Attendance alert – counsel employee');
  else if (att.late >= 2) remarks.push('Frequent late arrivals');
  if (skill.score < 5) remarks.push('Needs skill training');
  if (skill.categories.length >= 2 && skill.score >= 8) remarks.push('Multi-skilled – can be deployed across stations');
  if (att.score >= 9 && skill.score >= 7) remarks.push('Reliable – suitable for critical shifts');
  return remarks;
};

const scoreEmployee = (emp, attendanceRecords, weights) => {
  const attendance = calcAttendanceScore(attendanceRecords);
  const skill = calcSkillScore(emp.skills || []);
  const overall = round1(attendance.score * weights.attendance + skill.score * weights.skill);
  const rating = getRating(overall);

  return {
    employee: {
      _id: emp._id,
      employeeId: emp.employeeId,
      name: emp.name,
      department: emp.department,
      designation: emp.designation,
      shift: emp.shift,
      skills: emp.skills || []
    },
    attendance,
    skill,
    overall,
    rating,
    remarks: getRemarks(attendance, skill)
  };
};

module.exports = {
  scoreEmployee,
  calcAttendanceScore,
  calcSkillScore,
  getRating,
  CRITERIA: {
    attendancePoints: ATTENDANCE_POINTS,
    proficiencyPoints: PROFICIENCY_POINTS,
    maxProficiencyPoints: MAX_PROFICIENCY_POINTS,
    proficiencyMarks: PROFICIENCY_MARKS,
    maxBonus: MAX_BONUS,
    ratingBands: RATING_BANDS
  }
};
