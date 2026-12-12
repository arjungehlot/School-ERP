// Generates realistic DEMO seed data into src/data/*.json  (run: npm run seed)
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/data')
fs.mkdirSync(OUT, { recursive: true })

let seed = 20261212
const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const ri = (a, b) => Math.floor(rnd() * (b - a + 1)) + a
const pick = (arr) => arr[Math.floor(rnd() * arr.length)]
const chance = (p) => rnd() < p
const pad = (n, l = 3) => String(n).padStart(l, '0')
const write = (n, d) => fs.writeFileSync(path.join(OUT, n + '.json'), JSON.stringify(d))

const TODAY = '2026-12-12'
const YEAR = '2026-27'
const d = (s) => new Date(s + 'T00:00:00Z')
const iso = (dt) => dt.toISOString().slice(0, 10)
const addDays = (s, n) => iso(new Date(d(s).getTime() + n * 864e5))
const dow = (s) => d(s).getUTCDay()

const male = ['Aarav','Vivaan','Aditya','Arjun','Reyansh','Krishna','Ishaan','Rohan','Kabir','Dhruv','Yash','Rahul','Karan','Aman','Harsh','Nikhil','Manish','Sanjay','Vikram','Pranav','Ayush','Rudra','Devansh','Tanish','Lakshya']
const female = ['Ananya','Diya','Aadhya','Saanvi','Ishita','Kavya','Meera','Priya','Riya','Sneha','Pooja','Neha','Anjali','Divya','Nisha','Sakshi','Tanvi','Khushi','Aarohi','Myra','Pari','Zoya','Simran','Palak','Trisha']
const last = ['Sharma','Verma','Gupta','Singh','Patel','Reddy','Nair','Iyer','Kumar','Yadav','Mishra','Joshi','Mehta','Shah','Chauhan','Pandey','Rao','Das','Bose','Khan','Ansari','Kapoor','Malhotra','Saxena','Tiwari','Agarwal','Jain','Thakur','Bhatt','Desai']
const mfather = ['Rajesh','Suresh','Mahesh','Anil','Sunil','Ramesh','Dinesh','Vijay','Manoj','Ashok','Deepak','Sandeep','Pankaj','Naveen','Girish']
const mmother = ['Sunita','Anita','Kavita','Rekha','Seema','Meena','Geeta','Poonam','Sarita','Neeta','Usha','Radha','Savita','Manju','Sudha']
const cities = [['Lucknow','Lucknow'],['Kanpur','Kanpur Nagar'],['Barabanki','Barabanki'],['Unnao','Unnao'],['Sitapur','Sitapur'],['Raebareli','Raebareli']]
const bloods = ['A+','B+','O+','AB+','A-','B-','O-']
const mobile = () => '9' + ri(100000000, 999999999)

// ---------- school / settings ----------
const school = { name: 'Greenfield Public School', tagline: 'Nurturing minds, building futures', address: '14, Gomti Nagar Extension, Lucknow, Uttar Pradesh - 226010', phone: '+91 522 4001234', email: 'office@greenfield.edu.in', website: 'www.greenfield.edu.in', gstin: '09AABCG1234F1Z5', affiliation: 'CBSE / 2130456', principal: 'Dr. Meenakshi Rao', logo: '' }
write('school', school)

write('academicYears', [
  { id: 'AY-2025', name: '2025-26', startDate: '2025-04-01', endDate: '2026-03-31', status: 'Closed', isCurrent: false },
  { id: 'AY-2026', name: '2026-27', startDate: '2026-04-01', endDate: '2027-03-31', status: 'Active', isCurrent: true },
  { id: 'AY-2027', name: '2027-28', startDate: '2027-04-01', endDate: '2028-03-31', status: 'Upcoming', isCurrent: false },
])

// ---------- classes ----------
const classNames = ['LKG','UKG','Class 1','Class 2','Class 3','Class 4','Class 5','Class 6','Class 7','Class 8','Class 9','Class 10']
const sectionsList = ['A','B']
write('sections', ['A','B','C','D'].map((s, i) => ({ id: 'SEC-' + s, name: s, status: 'Active' })))

// ---------- departments / designations ----------
const depts = ['Pre-Primary','Primary','Middle School','Secondary','Administration','Accounts','Library & Lab','Support Services']
write('departments', depts.map((n, i) => ({ id: 'DEP-' + pad(i + 1, 2), name: n, head: '', description: n + ' department', status: 'Active' })))
const desigs = ['PGT','TGT','PRT','Nursery Teacher','Accountant','Office Clerk','Receptionist','Librarian','Lab Assistant','Peon','Security Guard','Counsellor']
write('designations', desigs.map((n, i) => ({ id: 'DSG-' + pad(i + 1, 2), name: n, type: i < 4 || i === 11 ? 'Teaching' : 'Non-Teaching', status: 'Active' })))

// ---------- employees ----------
const subjectsByLevel = (name) => {
  const o = classNames.indexOf(name)
  if (o <= 1) return ['English', 'Mathematics', 'EVS', 'Art & Rhymes', 'Hindi', 'Play & Activity']
  if (o <= 6) return ['English', 'Hindi', 'Mathematics', 'EVS', 'Computer', 'GK & Art']
  return ['English', 'Hindi', 'Mathematics', 'Science', 'Social Science', 'Computer']
}
const teacherSpecs = [
  ['English', 5], ['Hindi', 4], ['Mathematics', 6], ['Science', 4], ['Social Science', 3], ['Computer', 2], ['EVS', 2], ['Art & Rhymes', 2],
]
const employees = []
let en = 1
const teachers = []
for (const [sub, n] of teacherSpecs) for (let i = 0; i < n; i++) {
  const g = chance(0.55) ? 'F' : 'M'
  const o = sub === 'EVS' || sub === 'Art & Rhymes' ? ri(0, 6) : ri(2, 11)
  const des = sub === 'Art & Rhymes' ? 'Nursery Teacher' : o >= 10 ? 'PGT' : o >= 7 ? 'TGT' : 'PRT'
  const dep = o <= 1 ? 'DEP-01' : o <= 6 ? 'DEP-02' : o <= 9 ? 'DEP-03' : 'DEP-04'
  const nm = (g === 'F' ? pick(female) : pick(male)) + ' ' + pick(last)
  teachers.push({ id: 'EMP-' + pad(en), subject: sub })
  employees.push({
    id: 'EMP-' + pad(en), name: (g === 'F' ? 'Mrs. ' : 'Mr. ') + nm, photo: '', type: 'Teaching', gender: g === 'F' ? 'Female' : 'Male',
    departmentId: dep, designation: des, mobile: mobile(), email: nm.toLowerCase().replace(/\s/g, '.') + '@greenfield.edu.in',
    joiningDate: addDays('2012-06-01', ri(0, 4000)), dob: `${ri(1975, 1995)}-${pad(ri(1, 12), 2)}-${pad(ri(1, 28), 2)}`,
    qualification: pick(['M.Sc., B.Ed.', 'M.A., B.Ed.', 'M.Com, B.Ed.', 'MCA, B.Ed.', 'B.Sc., B.Ed.', 'M.Sc., M.Ed.']),
    experience: ri(2, 20), address: `${ri(1, 300)}, ${pick(['Indira Nagar', 'Aliganj', 'Jankipuram', 'Mahanagar', 'Alambagh', 'Rajajipuram'])}, Lucknow`,
    salary: des === 'PGT' ? ri(52, 65) * 1000 : des === 'TGT' ? ri(40, 50) * 1000 : ri(26, 36) * 1000, status: 'Active',
    specialization: sub, assignedSubjects: sub, classTeacherOf: '', periodsPerWeek: ri(24, 32),
  })
  en++
}
// make one teacher's birthday today for demo
employees[3].dob = '1988-12-12'
const staffSpecs = [
  ['Accountant', 'DEP-06', 38000], ['Accountant', 'DEP-06', 30000], ['Office Clerk', 'DEP-05', 22000], ['Office Clerk', 'DEP-05', 21000], ['Receptionist', 'DEP-05', 20000],
  ['Librarian', 'DEP-07', 28000], ['Lab Assistant', 'DEP-07', 18000], ['Counsellor', 'DEP-05', 32000], ['Peon', 'DEP-08', 14000], ['Peon', 'DEP-08', 14000], ['Peon', 'DEP-08', 13500],
  ['Security Guard', 'DEP-08', 15000], ['Security Guard', 'DEP-08', 15000], ['Office Clerk', 'DEP-05', 21500], ['Lab Assistant', 'DEP-07', 18500], ['Peon', 'DEP-08', 13500],
]
for (const [des, dep, sal] of staffSpecs) {
  const g = ['Receptionist', 'Counsellor', 'Librarian'].includes(des) ? 'F' : chance(0.3) ? 'F' : 'M'
  const nm = (g === 'F' ? pick(female) : pick(male)) + ' ' + pick(last)
  employees.push({
    id: 'EMP-' + pad(en), name: nm, photo: '', type: 'Non-Teaching', gender: g === 'F' ? 'Female' : 'Male', departmentId: dep, designation: des, mobile: mobile(),
    email: nm.toLowerCase().replace(/\s/g, '.') + '@greenfield.edu.in', joiningDate: addDays('2014-04-01', ri(0, 3800)), dob: `${ri(1970, 1999)}-${pad(ri(1, 12), 2)}-${pad(ri(1, 28), 2)}`,
    qualification: pick(['B.Com', 'M.Com', 'BA', '12th Pass', '10th Pass', 'B.Lib', 'B.Sc.']), experience: ri(1, 15), address: `${ri(1, 200)}, ${pick(['Chinhat', 'Telibagh', 'Kakori', 'Amausi'])}, Lucknow`,
    salary: sal, status: 'Active', specialization: '', assignedSubjects: '', classTeacherOf: '', periodsPerWeek: 0,
  })
  en++
}
employees[employees.length - 3].status = 'On Leave'

// ---------- classes (class+section) ----------
const classes = []
let ti = 0
for (let o = 0; o < classNames.length; o++) for (const s of sectionsList) {
  const id = `CLS-${pad(o + 1, 2)}${s}`
  const tid = employees[ti % 28].id; ti++
  employees.find((e) => e.id === tid).classTeacherOf = id
  classes.push({ id, className: classNames[o], order: o, section: s, classTeacherId: tid, room: `${100 + o * 2 + (s === 'B' ? 1 : 0)}`, maxStudents: 40, year: YEAR, status: 'Active' })
}
write('classes', classes)
write('employees', employees)

// ---------- subjects ----------
const subjects = []
let sc = 1
for (const cn of classNames) for (const nm of subjectsByLevel(cn)) {
  const cands = teachers.filter((t) => t.subject === nm || (nm === 'Play & Activity' && t.subject === 'Art & Rhymes') || (nm === 'GK & Art' && t.subject === 'Art & Rhymes'))
  const t = cands.length ? pick(cands) : pick(teachers)
  subjects.push({ id: 'SUB-' + pad(sc), name: nm, code: nm.slice(0, 3).toUpperCase() + pad(classNames.indexOf(cn) + 1, 2), className: cn, type: ['Computer', 'Art & Rhymes', 'GK & Art', 'Play & Activity'].includes(nm) ? 'Co-scholastic' : 'Core', maxMarks: 100, passMarks: 33, teacherId: t.id })
  sc++
}
write('subjects', subjects)

// ---------- transport ----------
const vehicles = [], drivers = [], conductors = [], routes = [], stops = []
const routeDefs = [
  ['Gomti Nagar Loop', 'Gomti Nagar', 1800, 14, ['Patrakarpuram', 'Vibhuti Khand', 'Viram Khand', 'Vikas Nagar', 'Gomti Nagar Ext']],
  ['Aliganj - Indira Nagar', 'Aliganj', 1500, 11, ['Aliganj Market', 'Kapoorthala', 'Sector Q', 'Indira Nagar', 'Munshi Pulia']],
  ['Alambagh - Charbagh', 'Alambagh', 1600, 16, ['Alambagh Bus Stand', 'Charbagh', 'Naka Hindola', 'Aminabad', 'Hazratganj']],
  ['Jankipuram Route', 'Jankipuram', 1700, 13, ['Jankipuram Chauraha', 'Kursi Road', 'Sector H', 'Mahanagar', 'Nirala Nagar']],
  ['Chinhat - Faizabad Rd', 'Chinhat', 2000, 18, ['Chinhat', 'Matiyari', 'Faizabad Rd Crossing', 'Telibagh', 'Sitapur Rd']],
  ['Rajajipuram - Aishbagh', 'Rajajipuram', 1550, 12, ['Rajajipuram', 'Aishbagh', 'Daliganj', 'Kaiserbagh', 'Lalbagh']],
]
const vtypes = ['School Bus', 'School Bus', 'Mini Bus', 'School Bus', 'Mini Bus', 'School Bus']
const now = TODAY
routeDefs.forEach((r, i) => {
  const n = i + 1
  const vid = 'VEH-' + pad(n), did = 'DRV-' + pad(n), cid = 'CON-' + pad(n), rid = 'RT-' + pad(n)
  const dn = pick(mfather) + ' ' + pick(last)
  const cap = vtypes[i] === 'Mini Bus' ? 30 : 45
  vehicles.push({
    id: vid, busNumber: 'Bus ' + n, registrationNumber: `UP32 ${pick(['AT', 'BX', 'CD', 'EJ'])} ${ri(1000, 9999)}`, vehicleType: vtypes[i], seatingCapacity: cap, model: pick(['Tata Starbus', 'Ashok Leyland Lynx', 'Eicher Skyline', 'Force Traveller']),
    insuranceExpiry: addDays(now, i === 1 ? 12 : ri(60, 300)), fitnessExpiry: addDays(now, i === 3 ? 20 : ri(90, 400)), permitExpiry: addDays(now, ri(100, 600)), pollutionExpiry: addDays(now, i === 4 ? -5 : ri(25, 150)),
    driverId: did, conductorId: cid, routeId: rid, status: i === 5 ? 'Under Maintenance' : 'Active',
  })
  drivers.push({ id: did, name: dn, mobile: mobile(), address: `${ri(1, 99)}, ${r[1]}, Lucknow`, licenseNumber: `UP32 20${ri(10, 19)}${ri(1000000, 9999999)}`, licenseExpiry: addDays(now, ri(150, 1500)), joiningDate: addDays('2015-04-01', ri(0, 3000)), vehicleId: vid, status: 'Active' })
  conductors.push({ id: cid, name: pick(mfather) + ' ' + pick(last), mobile: mobile(), address: `${ri(1, 99)}, ${r[1]}, Lucknow`, joiningDate: addDays('2016-04-01', ri(0, 3000)), vehicleId: vid, status: 'Active' })
  routes.push({ id: rid, name: r[0], startingPoint: r[1], destination: 'Greenfield Public School', estimatedDistance: r[3], monthlyFee: r[2], busId: vid, status: i === 5 ? 'Suspended' : 'Active' })
  r[4].forEach((s, k) => stops.push({ id: `STP-${pad(n)}${k + 1}`, routeId: rid, name: s, sequence: k + 1, pickupTime: `${String(6 + Math.floor((k * 12) / 60)).padStart(2, '0')}:${pad((20 + k * 12) % 60, 2)}`, dropTime: `${String(14 + Math.floor((k * 9) / 60)).padStart(2, '0')}:${pad((35 + k * 9) % 60, 2)}`, fee: r[2] + (4 - k) * 0 - k * 50 }))
})
write('vehicles', vehicles); write('drivers', drivers); write('conductors', conductors); write('routes', routes); write('stops', stops)

const maint = []
for (let i = 0; i < 14; i++) { const v = vehicles[i % 6]; const dt = addDays('2026-04-05', ri(0, 235)); maint.push({ id: 'MNT-' + pad(i + 1), vehicleId: v.id, serviceDate: dt, type: pick(['Periodic Service', 'Tyre Replacement', 'Brake Service', 'Engine Repair', 'AC / Electrical', 'Body Work']), description: pick(['Routine inspection and oil change', 'All four tyres replaced', 'Brake pads and liners replaced', 'Clutch plate and engine tuning', 'Wiring and battery replaced', 'Seat repair and repainting']), cost: ri(3, 45) * 1000, nextServiceDate: addDays(dt, ri(60, 120)) }) }
write('maintenance', maint)
const fuel = []
for (let i = 0; i < 40; i++) { const v = vehicles[i % 6]; const q = ri(40, 90); fuel.push({ id: 'FUL-' + pad(i + 1), vehicleId: v.id, date: addDays('2026-10-01', ri(0, 70)), quantity: q, amount: Math.round(q * 92.5), odometer: 30000 + i * 310 + ri(0, 90), station: pick(['IOCL Gomti Nagar', 'HP Kapoorthala', 'BPCL Alambagh', 'Reliance Faizabad Rd']) }) }
write('fuelRecords', fuel)

// ---------- students ----------
const students = []
let sn = 1
const routeStopsMap = {}
stops.forEach((s) => (routeStopsMap[s.routeId] ||= []).push(s))
const busLoad = {}
const assignments = []
for (const c of classes) {
  const count = 11
  for (let r = 1; r <= count; r++) {
    const g = chance(0.5) ? 'Female' : 'Male'
    const fn = g === 'Female' ? pick(female) : pick(male)
    const ln = pick(last)
    const age = 4 + c.order
    const dob = `${2026 - age - ri(0, 1)}-${pad(ri(1, 12), 2)}-${pad(ri(1, 28), 2)}`
    const [city, dist] = pick(cities)
    const id = 'STU-' + pad(sn, 4)
    const needT = chance(0.38)
    let routeId = '', stopId = ''
    if (needT) {
      const rt = pick(routes.filter((x) => x.status === 'Active'))
      const veh = vehicles.find((v) => v.id === rt.busId)
      if ((busLoad[veh.id] || 0) < veh.seatingCapacity) {
        busLoad[veh.id] = (busLoad[veh.id] || 0) + 1
        const st = pick(routeStopsMap[rt.id]); routeId = rt.id; stopId = st.id
        assignments.push({ id: 'TRA-' + pad(assignments.length + 1, 4), studentId: id, className: c.className, routeId, stopId, busId: veh.id, pickupPoint: st.name, fee: st.fee, assignmentDate: '2026-04-' + pad(ri(1, 20), 2), status: 'Active' })
      }
    }
    students.push({
      id, admissionNo: `ADM-${c.order < 2 ? 2026 : 2020 + Math.min(c.order, 5)}-${pad(sn, 4)}`, name: `${fn} ${ln}`, photo: '', dob, gender: g, bloodGroup: pick(bloods), religion: pick(['Hindu', 'Hindu', 'Hindu', 'Muslim', 'Sikh', 'Christian']), category: pick(['General', 'OBC', 'SC', 'General', 'OBC']),
      admissionDate: c.order < 2 ? '2026-04-' + pad(ri(1, 25), 2) : addDays('2020-04-01', ri(0, 2100)), year: YEAR, classId: c.id, rollNumber: r,
      fatherName: `${pick(mfather)} ${ln}`, motherName: `${pick(mmother)} ${ln}`, guardianName: '', parentMobile: mobile(), alternateMobile: chance(0.6) ? mobile() : '', email: `${ln.toLowerCase()}.${fn.toLowerCase()}${ri(1, 99)}@gmail.com`,
      address: `${ri(1, 400)}, ${pick(['Sector', 'Block', 'Lane'])} ${pick(['A', 'B', 'C', '4', '7'])}, ${pick(['Vikas Nagar', 'Aliganj', 'Mahanagar', 'Indira Nagar', 'Kalyanpur'])}`, city, district: dist, state: 'Uttar Pradesh', pin: String(226000 + ri(1, 30)),
      previousSchool: c.order < 2 ? '' : pick(['St. Mary Convent', 'City Montessori', 'DPS Lucknow', 'Little Flower School', '']), transportRequired: !!routeId, routeId, stopId, status: 'Active',
    })
    sn++
  }
}
// birthdays today
students[5].dob = '2015-12-12'; students[40].dob = '2017-12-12'; students[120].dob = '2012-12-12'
// withdrawn
students[17].status = 'Withdrawn'; students[88].status = 'Withdrawn'; students[201].status = 'Transferred'
students.forEach((s) => { if (s.status !== 'Active' && s.routeId) { const a = assignments.find((x) => x.studentId === s.id); if (a) a.status = 'Inactive' } })
write('students', students)
write('transportAssignments', assignments.map(({ className, ...r }) => r))

// admissions
const admissions = []
for (let i = 1; i <= 14; i++) {
  const g = chance(0.5) ? 'Female' : 'Male'; const ln = pick(last)
  admissions.push({ id: 'APP-' + pad(i), applicationNo: `APP-2026-${pad(i, 4)}`, studentName: `${g === 'Female' ? pick(female) : pick(male)} ${ln}`, dob: `${ri(2010, 2022)}-${pad(ri(1, 12), 2)}-${pad(ri(1, 28), 2)}`, gender: g, classApplied: pick(classNames), parentName: `${pick(mfather)} ${ln}`, mobile: mobile(), email: `${ln.toLowerCase()}${ri(1, 99)}@gmail.com`, applicationDate: addDays('2026-11-01', ri(0, 40)), status: i <= 7 ? 'Pending' : i <= 10 ? 'Approved' : i <= 12 ? 'Rejected' : 'Pending', remarks: pick(['Documents verified', 'Awaiting entrance test', 'Sibling in school', 'Needs transport', 'Interview scheduled']) })
}
write('admissions', admissions)

// promotions history (previous year)
const promotions = []
students.filter((s) => classes.find((c) => c.id === s.classId).order >= 3).slice(0, 70).forEach((s, i) => {
  const c = classes.find((x) => x.id === s.classId)
  const prev = classes.find((x) => x.order === c.order - 1 && x.section === c.section)
  promotions.push({ id: 'PRM-' + pad(i + 1), studentId: s.id, fromClassId: prev.id, toClassId: c.id, fromYear: '2025-26', toYear: YEAR, result: 'Promoted', date: '2026-04-02', remarks: 'Annual result: Pass' })
})
write('promotions', promotions)

// student documents
const docTypes = ['Birth Certificate', 'Aadhaar Card', 'Transfer Certificate', 'Previous Marksheet', 'Address Proof', 'Passport Photo']
const sdocs = []
for (let i = 0; i < 50; i++) { const s = pick(students); sdocs.push({ id: 'SDOC-' + pad(i + 1), studentId: s.id, docType: pick(docTypes), fileName: s.admissionNo + '-' + pick(['doc', 'scan']) + '.pdf', uploadedOn: addDays('2026-04-01', ri(0, 200)), status: pick(['Verified', 'Verified', 'Pending']), remarks: '' }) }
write('studentDocuments', sdocs)

// ---------- timetable ----------
const periods = [['08:00', '08:40'], ['08:40', '09:20'], ['09:20', '10:00'], ['10:20', '11:00'], ['11:00', '11:40'], ['11:40', '12:20'], ['12:20', '13:00']]
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const timetable = []
const busy = new Set()
let tt = 1
for (const day of days) for (let p = 0; p < 7; p++) {
  const order = [...classes].sort(() => rnd() - 0.5)
  for (const c of order) {
    const subs = subjects.filter((s) => s.className === c.className)
    const options = [...subs].sort(() => rnd() - 0.5)
    let chosen = null
    for (const s of options) { if (!busy.has(`${day}|${p}|${s.teacherId}`)) { chosen = s; break } }
    if (!chosen) continue
    busy.add(`${day}|${p}|${chosen.teacherId}`)
    timetable.push({ id: 'TT-' + pad(tt++, 5), classId: c.id, day, period: p + 1, startTime: periods[p][0], endTime: periods[p][1], subjectId: chosen.id, teacherId: chosen.teacherId, room: c.room, isBreak: false })
  }
}
write('timetable', timetable)

// ---------- exams ----------
const exams = [
  { id: 'EXM-01', name: 'Unit Test 1', type: 'Unit Test', year: YEAR, startDate: '2026-07-14', endDate: '2026-07-20', maxMarks: 100, status: 'Completed', description: 'First unit test of the session' },
  { id: 'EXM-02', name: 'Half Yearly Examination', type: 'Half Yearly', year: YEAR, startDate: '2026-09-21', endDate: '2026-10-01', maxMarks: 100, status: 'Completed', description: 'Half yearly written examination for all classes' },
  { id: 'EXM-03', name: 'Unit Test 2', type: 'Unit Test', year: YEAR, startDate: '2026-12-15', endDate: '2026-12-21', maxMarks: 100, status: 'Scheduled', description: 'Second unit test' },
  { id: 'EXM-04', name: 'Practical Examination', type: 'Practical Examination', year: YEAR, startDate: '2027-02-08', endDate: '2027-02-15', maxMarks: 50, status: 'Scheduled', description: 'Computer and science practicals' },
  { id: 'EXM-05', name: 'Annual Examination', type: 'Annual Examination', year: YEAR, startDate: '2027-03-01', endDate: '2027-03-15', maxMarks: 100, status: 'Scheduled', description: 'Final annual examination' },
]
write('examinations', exams)
const examSchedule = []
for (const ex of exams.filter((e) => e.status === 'Scheduled' && e.type !== 'Practical Examination')) {
  for (const cn of classNames) subjectsByLevel(cn).forEach((sn2, k) => {
    const sub = subjects.find((s) => s.className === cn && s.name === sn2)
    examSchedule.push({ id: 'ES-' + pad(examSchedule.length + 1, 4), examId: ex.id, className: cn, subjectId: sub.id, date: addDays(ex.startDate, k), startTime: '09:00', endTime: '11:00', room: 'Exam Hall ' + (1 + (classNames.indexOf(cn) % 4)) })
  })
}
write('examSchedule', examSchedule)
const results = []
const ability = {}
students.forEach((s) => (ability[s.id] = Math.min(92, Math.max(35, 62 + (rnd() + rnd() + rnd() - 1.5) * 38))))
for (const ex of exams.filter((e) => e.status === 'Completed')) for (const s of students) {
  const c = classes.find((x) => x.id === s.classId)
  for (const sub of subjects.filter((x) => x.className === c.className)) results.push({ id: 'RES-' + pad(results.length + 1, 5), examId: ex.id, studentId: s.id, subjectId: sub.id, marks: Math.max(8, Math.min(100, Math.round(ability[s.id] + ri(-12, 12)))), remarks: '' })
}
write('results', results)

// ---------- homework / holidays ----------
const homework = []
for (let i = 0; i < 18; i++) { const c = pick(classes); const sub = pick(subjects.filter((s) => s.className === c.className)); const ad = addDays('2026-12-01', ri(0, 11)); homework.push({ id: 'HW-' + pad(i + 1), classId: c.id, subjectId: sub.id, teacherId: sub.teacherId, title: pick(['Chapter exercises', 'Worksheet practice', 'Project work', 'Revision notes', 'Handwriting practice']), assignedDate: ad, dueDate: addDays(ad, ri(2, 7)), description: 'Complete the assigned exercises neatly in the notebook and submit before the due date. Parents are requested to supervise.', attachment: '', submissionStatus: pick(['Open', 'Open', 'Submitted', 'Checked']) }) }
write('homework', homework)
write('holidays', [
  ['Diwali Break', '2026-11-08', '2026-11-11', 'Festival'], ['Guru Nanak Jayanti', '2026-11-24', '2026-11-24', 'Festival'], ['Winter Break', '2026-12-25', '2027-01-01', 'Vacation'], ['Republic Day', '2027-01-26', '2027-01-26', 'National'], ['Holi', '2027-03-04', '2027-03-04', 'Festival'],
  ['Independence Day', '2026-08-15', '2026-08-15', 'National'], ['Gandhi Jayanti', '2026-10-02', '2026-10-02', 'National'], ['Dussehra', '2026-10-20', '2026-10-20', 'Festival'], ['Christmas', '2026-12-25', '2026-12-25', 'Festival'],
].map((h, i) => ({ id: 'HOL-' + pad(i + 1), name: h[0], fromDate: h[1], toDate: h[2], type: h[3], description: h[0] + ' - school closed' })))

// ---------- attendance ----------
const schoolDays = []
for (let k = 0; k < 40 && schoolDays.length < 18; k++) { const dt = addDays(TODAY, -k); if (dow(dt) !== 0) schoolDays.push(dt) }
const sAtt = []
for (const dt of schoolDays) for (const s of students) {
  if (s.status !== 'Active') continue
  const a = ability[s.id] > 50 ? 0.05 : 0.11
  const x = rnd()
  const status = x < a ? 'Absent' : x < a + 0.03 ? 'Late' : x < a + 0.045 ? 'Leave' : x < a + 0.05 ? 'Half Day' : 'Present'
  sAtt.push({ id: `SA-${s.id}-${dt}`, studentId: s.id, classId: s.classId, date: dt, status, markedBy: 'USR-03', history: [] })
}
write('attendance', sAtt)
const eAtt = []
for (const dt of schoolDays) for (const e of employees) {
  const x = rnd(); const st = x < 0.04 ? 'Absent' : x < 0.09 ? 'Late' : x < 0.11 ? 'Leave' : 'Present'
  const ci = st === 'Absent' || st === 'Leave' ? '' : st === 'Late' ? `08:${pad(ri(16, 40), 2)}` : `07:${pad(ri(30, 59), 2)}`
  const co = ci ? `${ri(15, 16)}:${pad(ri(0, 59), 2)}` : ''
  eAtt.push({ id: `EA-${e.id}-${dt}`, employeeId: e.id, date: dt, checkIn: ci, checkOut: co, status: st })
}
write('employeeAttendance', eAtt)

// ---------- leave / payroll ----------
const leaves = []
for (let i = 0; i < 16; i++) { const e = pick(employees); const f = addDays('2026-10-01', ri(0, 80)); const n = ri(1, 4); leaves.push({ id: 'LV-' + pad(i + 1), employeeId: e.id, leaveType: pick(['Casual Leave', 'Sick Leave', 'Earned Leave', 'Maternity Leave']), fromDate: f, toDate: addDays(f, n - 1), days: n, reason: pick(['Family function', 'Fever and rest', 'Medical appointment', 'Personal work', 'Out of station']), status: i < 4 ? 'Pending' : pick(['Approved', 'Approved', 'Rejected']), approvedBy: i < 4 ? '' : 'Dr. Meenakshi Rao' }) }
write('leaveRecords', leaves)
const payroll = []
for (const m of ['2026-04','2026-05','2026-06','2026-07','2026-08','2026-09', '2026-10', '2026-11']) for (const e of employees) {
  const allow = Math.round(e.salary * 0.2), ded = Math.round(e.salary * 0.12), adv = chance(0.06) ? 2000 : 0
  payroll.push({ id: 'PAY-' + pad(payroll.length + 1, 4), employeeId: e.id, month: m, basic: e.salary, allowances: allow, deductions: ded, advance: adv, net: e.salary + allow - ded - adv, paymentDate: m + '-28', status: 'Paid' })
}
write('payroll', payroll)
write('employeeDocuments', employees.slice(0, 24).map((e, i) => ({ id: 'EDOC-' + pad(i + 1), employeeId: e.id, docType: pick(['Appointment Letter', 'Aadhaar Card', 'Degree Certificate', 'PAN Card', 'Experience Letter']), fileName: e.id + '-doc.pdf', uploadedOn: addDays('2026-04-01', ri(0, 150)), status: pick(['Verified', 'Verified', 'Pending']) })))

// ---------- fees ----------
const feeHeads = ['Admission Fee', 'Tuition Fee', 'Annual Fee', 'Development Fee', 'Examination Fee', 'Computer Fee', 'Library Fee', 'Sports Fee', 'Transport Fee', 'Other Fees']
const structures = []
for (const cn of classNames) {
  const o = classNames.indexOf(cn)
  const rows = [['Admission Fee', 5000, 'One Time'], ['Tuition Fee', 18000 + o * 2400, 'Yearly'], ['Annual Fee', 4000 + o * 150, 'Yearly'], ['Development Fee', 3000, 'Yearly'], ['Examination Fee', 1200 + o * 100, 'Yearly'], ['Library Fee', 800, 'Yearly'], ['Sports Fee', 900, 'Yearly']]
  if (o >= 2) rows.push(['Computer Fee', 1800 + o * 60, 'Yearly'])
  for (const [h, a, f] of rows) structures.push({ id: 'FS-' + pad(structures.length + 1, 3), year: YEAR, className: cn, head: h, amount: a, frequency: f, status: 'Active' })
}
write('feeStructures', structures)

const dueMap = { Quarterly: [['Q1 (Apr-Jun)', '2026-04-10'], ['Q2 (Jul-Sep)', '2026-07-10'], ['Q3 (Oct-Dec)', '2026-10-10'], ['Q4 (Jan-Mar)', '2027-01-10']] }
const studentFees = [], invoices = [], receipts = [], discounts = []
let inv = 1, rc = 1
const modes = ['Cash', 'UPI', 'UPI', 'Bank Transfer', 'Cheque', 'Card']
const recvBy = ['Accountant - Neha Kapoor', 'Accountant - Ramesh Joshi']
for (const s of students) {
  const c = classes.find((x) => x.id === s.classId)
  const st = structures.filter((f) => f.className === c.className && (f.head !== 'Admission Fee' || c.order < 2))
  const items = st.map((f) => ({ head: f.head, amount: f.amount }))
  const asg = assignments.find((a) => a.studentId === s.id)
  const tf = asg ? asg.fee * 12 : 0
  if (tf) items.push({ head: 'Transport Fee', amount: tf })
  const total = items.reduce((a, b) => a + b.amount, 0)
  const per = Math.round(total / 4)
  const insts = dueMap.Quarterly.map(([name, due], k) => ({ name, dueDate: due, amount: k === 3 ? total - per * 3 : per }))
  const fid = 'SF-' + pad(studentFees.length + 1, 4)
  studentFees.push({ id: fid, studentId: s.id, year: YEAR, className: c.className, plan: 'Quarterly', items, transportFee: tf, total, installments: insts, status: 'Active' })
  // invoices
  const myInv = insts.map((it, k) => { const o = { id: 'INV-' + pad(inv, 5), invoiceNo: `INV-2026-${pad(inv, 5)}`, studentId: s.id, assignmentId: fid, installmentIndex: k, installmentName: it.name, issueDate: addDays(it.dueDate, -10), dueDate: it.dueDate, amount: it.amount }; inv++; invoices.push(o); return o })
  if (s.status !== 'Active') continue
  // payment behaviour
  const r = rnd()
  const dueCount = r < 0.5 ? 3 : r < 0.75 ? 2 : r < 0.9 ? 1 : 0
  for (let k = 0; k < dueCount; k++) {
    const it = myInv[k]
    const late = k === dueCount - 1 && dueCount === 3 && chance(0.12)
    const dt = late ? addDays('2026-12-01', ri(0, 11)) : addDays(it.dueDate, ri(-8, 42))
    const partial = chance(0.12)
    const amts = partial ? [Math.round(it.amount * 0.6), it.amount - Math.round(it.amount * 0.6)] : [it.amount]
    amts.forEach((a, j) => {
      if (partial && j === 1 && chance(0.6)) return
      const date = j === 0 ? dt : addDays(dt, ri(5, 25))
      if (date > TODAY) return
      receipts.push({ id: 'RCP-' + pad(rc, 5), receiptNo: `RCP-2026-${pad(rc, 5)}`, studentId: s.id, invoiceId: it.id, date, amount: a, mode: pick(modes), reference: '', remarks: partial ? 'Partial payment' : '', receivedBy: pick(recvBy) })
      rc++
    })
  }
}
receipts.forEach((r) => { if (r.mode !== 'Cash') r.reference = (r.mode === 'UPI' ? 'UPI' : r.mode === 'Cheque' ? 'CHQ' : 'TXN') + ri(100000000, 999999999) })
write('studentFees', studentFees); write('feeInvoices', invoices); write('feeReceipts', receipts)
const dtypes = ['Sibling Discount', 'Merit Scholarship', 'Staff Ward', 'Financial Aid']
for (let i = 0; i < 14; i++) { const s = pick(students.filter((x) => x.status === 'Active')); const sf = studentFees.find((f) => f.studentId === s.id); const pct = pick([5, 10, 15, 25]); discounts.push({ id: 'DIS-' + pad(i + 1), studentId: s.id, type: pick(dtypes), percentage: pct, amount: Math.round((sf.total * pct) / 100), reason: pick(['Second child in school', 'Topper of previous year', 'Teacher\'s ward', 'Income certificate submitted']), status: i < 10 ? 'Approved' : 'Pending', approvedBy: i < 10 ? 'Dr. Meenakshi Rao' : '', date: addDays('2026-04-05', ri(0, 200)) }) }
write('discounts', discounts)

// ---------- expenses / income ----------
const expenses = []
const cats = [['Electricity', 18000, 32000], ['Stationery', 4000, 15000], ['Repairs & Maintenance', 6000, 40000], ['Sports Equipment', 5000, 25000], ['Cleaning & Housekeeping', 8000, 14000], ['Internet & Telephone', 3000, 6000], ['Events & Functions', 10000, 45000], ['Lab Equipment', 8000, 35000], ['Printing', 2000, 9000]]
for (let i = 0; i < 48; i++) { const [c, lo, hi] = pick(cats); expenses.push({ id: 'EXP-' + pad(i + 1), category: c, date: addDays('2026-04-08', ri(0, 248)), amount: Math.round(ri(lo, hi) / 100) * 100, mode: pick(['Cash', 'UPI', 'Bank Transfer', 'Cheque']), vendor: pick(['Sharma Traders', 'UPPCL', 'Airtel Business', 'Lucknow Stationers', 'Bright Electricals', 'Sports Hub', 'Clean Pro Services']), description: c + ' expense for the month - bill verified and approved by the accounts department.', reference: 'BILL-' + ri(10000, 99999), attachment: '' }) }
write('expenses', expenses)
write('income', Array.from({ length: 14 }, (_, i) => ({ id: 'INC-' + pad(i + 1), source: pick(['Canteen Rent', 'Uniform Sales', 'Book Sales', 'Annual Day Tickets', 'Donation', 'Auditorium Rent']), date: addDays('2026-04-10', ri(0, 240)), amount: ri(3, 60) * 1000, mode: pick(['Cash', 'UPI', 'Bank Transfer']), reference: 'INC-' + ri(1000, 9999), description: 'Other school income' })))

// ---------- communication ----------
write('announcements', [
  ['Annual Day Rehearsals', 'Rehearsals for Annual Day begin from Monday. All participating students must attend.', 'All'], ['Winter Uniform', 'Students must wear winter uniform from 15th December.', 'Parents'], ['Staff Meeting', 'Staff meeting on Friday at 3 PM in the conference hall.', 'Teachers'], ['Unit Test 2 Schedule', 'Unit Test 2 datesheet has been published. Please check the Academics section.', 'Parents'],
  ['Fee Reminder', 'Third quarter fee dues must be cleared at the earliest to avoid late fee.', 'Parents'], ['Science Exhibition', 'Inter-house science exhibition on 20th December.', 'All'], ['Sports Day', 'Annual sports day registration open for Class 5 to 10.', 'Students'], ['Winter Break', 'School will remain closed from 25 Dec to 1 Jan.', 'All'],
].map((a, i) => ({ id: 'ANN-' + pad(i + 1), title: a[0], message: a[1], audience: a[2], date: addDays('2026-12-12', -i * 2), priority: i % 3 === 0 ? 'High' : 'Normal', postedBy: 'Dr. Meenakshi Rao', status: 'Published' })))
write('notices', [
  ['PTM on 19 December', 'Parent-teacher meeting for all classes. Time: 9 AM - 12 PM.', 'Parents'], ['Library Books Return', 'All library books must be returned before winter break.', 'Students'], ['Bus Route Change', 'Route 3 will pick up from the new Jankipuram stop from Monday.', 'Parents'], ['Duty Roster', 'Exam invigilation duty roster is available with the vice principal.', 'Teachers'],
  ['Staff Salary', 'December salary will be processed on 28th.', 'Staff'], ['Fire Drill', 'Fire safety drill will be conducted on Thursday.', 'All'], ['Admission Open 2027-28', 'Admissions for 2027-28 open from 1st January.', 'All'], ['Lost & Found', 'Items found in the playground are kept in the office.', 'All'],
].map((a, i) => ({ id: 'NOT-' + pad(i + 1), title: a[0], message: a[1], audience: a[2], className: '', date: addDays('2026-12-12', -i * 3), status: 'Published' })))
write('circulars', [['Examination Guidelines', 'All students must carry admit card and stationery.'], ['Transport Safety', 'Students must wait at their stops 5 minutes early.'], ['Mobile Phone Policy', 'Mobile phones are not permitted on campus.'], ['Winter Timings', 'School timings 8:30 AM to 2:30 PM from 15 Dec.'], ['Annual Fee Revision', 'Fee revision for 2027-28 will be communicated in January.']].map((a, i) => ({ id: 'CIR-' + pad(i + 1), circularNo: `CIR/2026/${pad(i + 12)}`, title: a[0], message: a[1], audience: 'All', date: addDays('2026-12-12', -i * 5), status: 'Published' })))
write('events', [
  ['Parent Teacher Meeting', '2026-12-19', 'Meeting'], ['Science Exhibition', '2026-12-20', 'Exhibition'], ['Unit Test 2 Begins', '2026-12-15', 'Exam'], ['Christmas Celebration', '2026-12-23', 'Celebration'], ['Winter Break Begins', '2026-12-25', 'Holiday'], ['School Reopens', '2027-01-02', 'Holiday'],
  ['Republic Day Celebration', '2027-01-26', 'Celebration'], ['Annual Day', '2027-02-06', 'Function'], ['Inter-House Sports Meet', '2026-12-17', 'Sports'], ['Teachers Training', '2026-12-13', 'Training'], ['Fee Due Date (Q4)', '2027-01-10', 'Finance'], ['Book Fair', '2026-12-18', 'Exhibition'],
].map((e, i) => ({ id: 'EVT-' + pad(i + 1), title: e[0], date: e[1], type: e[2], venue: 'School Campus', description: e[0] + ' - all are invited to participate.' })))
write('messageTemplates', [
  ['Fee Reminder', 'Dear Parent, fee of Rs. {amount} for {student} ({class}) is pending. Kindly pay at the earliest. - Greenfield Public School'],
  ['Absence Alert', 'Dear Parent, {student} ({class}) was absent today. Please inform the class teacher. - Greenfield Public School'],
  ['PTM Invitation', 'Dear Parent, PTM is scheduled on 19 Dec, 9 AM - 12 PM. Your presence is requested. - Greenfield Public School'],
  ['Holiday Notice', 'Dear Parent, school will remain closed from 25 Dec to 1 Jan for winter break. - Greenfield Public School'],
  ['Exam Notice', 'Dear Parent, Unit Test 2 for {student} begins 15 Dec. Please ensure preparation. - Greenfield Public School'],
].map((t, i) => ({ id: 'TPL-' + pad(i + 1), name: t[0], channel: 'WhatsApp / SMS', body: t[1] })))
write('messages', [
  { id: 'MSG-001', channel: 'WhatsApp', audience: 'Class 5 - A Parents', recipients: 11, subject: 'PTM Invitation', body: 'Dear Parent, PTM is scheduled on 19 Dec, 9 AM - 12 PM.', createdOn: '2026-12-10', status: 'Draft' },
  { id: 'MSG-002', channel: 'SMS', audience: 'Fee Defaulters', recipients: 48, subject: 'Fee Reminder', body: 'Dear Parent, fee is pending. Kindly pay at the earliest.', createdOn: '2026-12-11', status: 'Draft' },
])

// ---------- users / roles / settings ----------
const mods = ['dashboard', 'students', 'academics', 'hr', 'fees', 'transport', 'attendance', 'communication', 'reports', 'settings']
const A = ['view', 'add', 'edit', 'delete']
const allp = Object.fromEntries(mods.map((m) => [m, [...A]]))
const mk = (o) => Object.fromEntries(mods.map((m) => [m, o[m] || []]))
const roles = [
  { id: 'ROLE-01', name: 'Super Admin', description: 'Full access to everything', permissions: allp },
  { id: 'ROLE-02', name: 'Principal', description: 'Academic and administrative head', permissions: { ...allp, settings: ['view', 'edit'] } },
  { id: 'ROLE-03', name: 'Accountant', description: 'Fees, finance and reports', permissions: mk({ dashboard: ['view'], students: ['view'], fees: [...A], reports: ['view'], communication: ['view'] }) },
  { id: 'ROLE-04', name: 'Teacher', description: 'Classroom operations', permissions: mk({ dashboard: ['view'], students: ['view'], academics: ['view', 'add', 'edit'], attendance: ['view', 'add', 'edit'], communication: ['view', 'add'], reports: ['view'] }) },
  { id: 'ROLE-05', name: 'HR Manager', description: 'Staff, leave and payroll', permissions: mk({ dashboard: ['view'], hr: [...A], attendance: ['view', 'add', 'edit'], reports: ['view'] }) },
  { id: 'ROLE-06', name: 'Transport Manager', description: 'Fleet and routes', permissions: mk({ dashboard: ['view'], transport: [...A], students: ['view'], reports: ['view'] }) },
  { id: 'ROLE-07', name: 'Receptionist', description: 'Front desk and admissions', permissions: mk({ dashboard: ['view'], students: ['view', 'add', 'edit'], communication: ['view', 'add'], attendance: ['view'] }) },
  { id: 'ROLE-08', name: 'Librarian', description: 'Library access', permissions: mk({ dashboard: ['view'], students: ['view'], reports: ['view'] }) },
]
write('roles', roles)
write('users', [
  ['Dr. Meenakshi Rao', 'ROLE-02', 'Principal'], ['Admin User', 'ROLE-01', 'System Administrator'], ['Neha Kapoor', 'ROLE-03', 'Accountant'], ['Ramesh Joshi', 'ROLE-03', 'Accountant'], ['Sunita Verma', 'ROLE-04', 'Teacher'], ['Pankaj Mishra', 'ROLE-05', 'HR Manager'], ['Dinesh Yadav', 'ROLE-06', 'Transport Manager'], ['Priya Saxena', 'ROLE-07', 'Receptionist'],
].map((u, i) => ({ id: 'USR-' + pad(i + 1, 2), name: u[0], username: u[0].toLowerCase().replace(/[^a-z]/g, '.').replace(/\.+/g, '.'), email: u[0].split(' ').pop().toLowerCase() + '@greenfield.edu.in', roleId: u[1], designation: u[2], status: 'Active' })))
write('settings', {
  currentUserId: 'USR-01', currentYear: YEAR, feeHeads, paymentModes: ['Cash', 'UPI', 'Bank Transfer', 'Cheque', 'Card', 'Other'], installmentPlans: ['Monthly', 'Quarterly', 'Half-Yearly', 'Yearly', 'Custom'], lateFeePerDay: 10,
  numbering: { invoicePrefix: 'INV-2026-', receiptPrefix: 'RCP-2026-', admissionPrefix: 'ADM-2026-', applicationPrefix: 'APP-2026-' },
  notifications: { feeOverdue: true, documentExpiry: true, pendingAdmissions: true, leaveRequests: true, birthdays: true, lowAttendance: false },
  demoData: true,
})
write('notifications', [
  { id: 'NTF-01', title: 'Welcome to Greenfield ERP', message: 'This installation contains DEMO data. Use Settings > Data Management to reset or clear it.', date: TODAY, type: 'info', read: false },
  { id: 'NTF-02', title: 'Unit Test 2 starts 15 Dec', message: 'Exam schedule has been published for all classes.', date: TODAY, type: 'exam', read: false },
])
write('auditLogs', [{ id: 'LOG-0001', ts: TODAY + 'T09:00:00', user: 'System', action: 'Seed', entity: 'system', entityId: '', label: 'Demo data loaded' }])
console.log('Seed done:', { students: students.length, employees: employees.length, timetable: timetable.length, results: results.length, attendance: sAtt.length, receipts: receipts.length, invoices: invoices.length })
