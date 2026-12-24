/**
 * Demo mode, for a public link that anyone can open (DEMO_MODE=true).
 *
 * - Visitors can add and delete classes, so they can try the conflict checks.
 * - Courses, sections, instructors, rooms and timeslots are read-only, so nobody
 *   can put their own text on the site.
 * - The sample timetable is put back every hour.
 */
const mongoose = require('mongoose');
const { restoreSampleData } = require('./sampleData');

const isDemo = process.env.DEMO_MODE === 'true';
const RESET_EVERY_MS = 60 * 60 * 1000;

const DemoState = mongoose.model('DemoState', new mongoose.Schema({
  _id: String,
  resetAt: Date
}));

const blockSampleEdits = (req, res, next) => {
  const isRead = ['GET', 'HEAD', 'OPTIONS'].includes(req.method);
  const isSchedule = /^\/schedule(\/|$)/i.test(req.path);
  if (isRead || isSchedule) {
    return next();
  }
  res.status(403).json({
    code: 'DEMO_READ_ONLY',
    error: 'This is a live demo, so the sample lists are read-only. You can add and delete classes on the schedule pages.'
  });
};

let nextResetAt = 0;
let refreshing = null;

const refresh = async () => {
  const state = await DemoState.findById('demo');
  let resetAt = state ? state.resetAt.getTime() : 0;
  if (Date.now() - resetAt >= RESET_EVERY_MS) {
    // Safe to run twice at once: every sample record has a fixed id.
    await restoreSampleData();
    resetAt = Date.now();
    await DemoState.updateOne({ _id: 'demo' }, { resetAt: new Date(resetAt) }, { upsert: true });
  }
  nextResetAt = resetAt + RESET_EVERY_MS;
};

const refreshSampleData = async () => {
  if (Date.now() < nextResetAt) {
    return;
  }
  if (!refreshing) {
    refreshing = refresh().finally(() => {
      refreshing = null;
    });
  }
  await refreshing;
};

module.exports = { isDemo, blockSampleEdits, refreshSampleData };
