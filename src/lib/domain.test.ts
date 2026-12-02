import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialSeedState } from '../data/seed';
import {
  batchApproveProposals,
  computeDashboardMetrics,
  confirmArchivePendingPhotos,
  confirmIncomingArchiveFile,
  confirmPassportField,
  createNewCase,
  createSharePackage,
  createSimulatedWhatsAppArchiveFile,
  decideShortlistCandidate,
  filterCases,
  promoteExternalCandidateToCase,
  registerCaseOutcome,
  resolveProposal,
  restoreExcludedCandidate,
  sendPecSollecito,
  submitExternalCandidate,
  toggleRevealPassportNumber,
} from './domain';

test('initial dashboard metrics match PDF specification', () => {
  const state = createInitialSeedState();
  const metrics = computeDashboardMetrics(state);
  assert.equal(metrics.activeCases, 48);
  assert.equal(metrics.expiringWithin7Days, 6);
  assert.equal(metrics.missingDocuments, 17);
  assert.equal(metrics.pendingProposals, 4);
  assert.equal(metrics.unprecompiled2027, 5);
});

test('filterCases filters by delayed, channel, precomp2027, and search query', () => {
  const state = createInitialSeedState();
  assert.equal(filterCases(state.cases, 'all', '').length, 7);
  assert.equal(filterCases(state.cases, 'delayed', '').length, 3);
  assert.equal(filterCases(state.cases, 'art23', '').length, 2);
  assert.equal(filterCases(state.cases, 'precomp2027', '').length, 5);
  assert.equal(filterCases(state.cases, 'all', 'youssef').length, 1);
  assert.equal(filterCases(state.cases, 'all', 'Meccanica Brianza')[0].id, 'pr_7Hk2Qm');
});

test('approving a proposal reduces pending counter and appends an audit log entry', () => {
  const state = createInitialSeedState();
  const next = resolveProposal(state, 'prop_1', 'approved');
  const metrics = computeDashboardMetrics(next);
  assert.equal(metrics.pendingProposals, 3);

  const youssef = next.cases.find((c) => c.id === 'pr_7Hk2Qm')!;
  assert.equal(youssef.activityLog.length, state.cases[0].activityLog.length + 1);
  assert.match(youssef.activityLog[0].message, /Approvato da Giulia R\./);

  const batchNext = batchApproveProposals(next, ['prop_2', 'prop_4']);
  assert.equal(computeDashboardMetrics(batchNext).pendingProposals, 1);
});

test('passport MRZ field confirmation and number reveal log audit events', () => {
  const state = createInitialSeedState();
  const confirmed = confirmPassportField(state, 'pr_7Hk2Qm', 'birthDate');
  const youssef = confirmed.cases.find((c) => c.id === 'pr_7Hk2Qm')!;
  const birthField = youssef.passportFields.find((f) => f.key === 'birthDate')!;
  assert.equal(birthField.confirmed, true);
  assert.match(youssef.activityLog[0].message, /NASCITA/);

  const revealed = toggleRevealPassportNumber(confirmed, 'pr_7Hk2Qm');
  const youssef2 = revealed.cases.find((c) => c.id === 'pr_7Hk2Qm')!;
  assert.equal(youssef2.passportNumberRevealed, true);
  assert.match(youssef2.activityLog[0].message, /GDPR/);
});

test('PEC reminder and stage outcome registration update case status', () => {
  const state = createInitialSeedState();
  const withPec = sendPecSollecito(state, 'pr_7Hk2Qm');
  assert.equal(withPec.cases[0].pecReminderSent, true);

  const advanced = registerCaseOutcome(withPec, 'pr_7Hk2Qm', 5, 'Nulla osta rilasciato oggi.');
  assert.equal(advanced.cases[0].currentStage, 5);
  assert.equal(advanced.cases[0].stageName, 'Visto');
  assert.equal(advanced.cases[0].isDelayed, false);
});

test('WhatsApp simulated incoming patentino updates case checklist upon confirmation', () => {
  const state = createInitialSeedState();
  const simFile = createSimulatedWhatsAppArchiveFile(0);
  const stateWithSim = {
    ...state,
    archiveFiles: [simFile, ...state.archiveFiles],
  };

  const confirmed = confirmIncomingArchiveFile(stateWithSim, simFile.id, 'studio-lavoro');
  const isoDoc = confirmed.cases[0].documents.find((d) => d.id === 'doc_iso')!;
  assert.equal(isoDoc.status, 'Verificato');
  assert.equal(computeDashboardMetrics(confirmed).missingDocuments, 16);
});

test('archive batch confirmation and share link package creation work end-to-end', () => {
  const state = createInitialSeedState();
  const batchDone = confirmArchivePendingPhotos(state);
  assert.equal(batchDone.archiveBatchConfirmed, true);
  assert.equal(batchDone.archiveFiles.filter((f) => f.needsConfirmation).length, 0);

  const { nextState, pkg } = createSharePackage(batchDone, ['arc_1', 'arc_3'], 'Meccanica Brianza Srl', 14);
  assert.equal(nextState.sharePackages.length, 1);
  assert.match(pkg.url, /^https:\/\/riva\.app\/share\/mb-tig-/);
  assert.equal(pkg.fileIds.length, 2);
});

test('matching shortlist decision and restoring excluded candidate update lists', () => {
  const state = createInitialSeedState();
  const decided = decideShortlistCandidate(state, 'mc_1', 'proposed', 'Profilo solido con 6 anni su inox');
  assert.equal(decided.matchingCandidates[0].decision, 'proposed');
  assert.equal(decided.matchingCandidates[0].decisionReason, 'Profilo solido con 6 anni su inox');

  const restored = restoreExcludedCandidate(decided, 'ex_1');
  assert.equal(restored.excludedCandidates.length, 11);
  assert.equal(restored.matchingCandidates.length, 4);
});

test('creating a new case prepends it and increments active case metric', () => {
  const state = createInitialSeedState();
  const { nextState, createdCase } = createNewCase(state, {
    candidateName: 'Karim Bennani',
    role: 'Saldatore MIG',
    company: 'Meccanica Brianza Srl',
    city: 'Casablanca',
    channelType: 'quote',
  });
  assert.equal(nextState.cases.length, 8);
  assert.equal(nextState.cases[0].id, createdCase.id);
  assert.equal(computeDashboardMetrics(nextState).activeCases, 49);
});

test('submitting a cold external candidate tags Acquisito dall’esterno and queues an agent proposal', () => {
  const state = createInitialSeedState();
  const initialExtCount = state.externalCandidates.length;
  const initialPending = computeDashboardMetrics(state).pendingProposals;

  const { nextState, createdCandidate } = submitExternalCandidate(state, {
    fullName: 'Rachid El Mansouri',
    role: 'Elettricista industriale',
    city: 'Rabat',
    phone: '+212 664 219 408',
    experienceYears: '5–8 anni',
    languages: ['Francese', 'Darija'],
    passportStatus: 'Valido (> 12 mesi)',
    availability: 'Entro 30 giorni',
    notes: 'Cablaggio PLC Siemens.',
    sourceChannel: 'Portale web pubblico',
  });

  assert.equal(nextState.externalCandidates.length, initialExtCount + 1);
  assert.equal(createdCandidate.acquisitionTag, "Acquisito dall'esterno");
  assert.equal(computeDashboardMetrics(nextState).pendingProposals, initialPending + 1);
  assert.match(nextState.proposals[0].description, /Acquisito dall'esterno/);

  const promoted = promoteExternalCandidateToCase(nextState, createdCandidate.id);
  assert.ok(promoted.createdCase);
  assert.equal(promoted.nextState.cases[0].candidateName, 'Rachid El Mansouri');
  assert.equal(promoted.nextState.externalCandidates[0].linkedCaseId, promoted.createdCase!.id);
});

test('createSharePackage automatically excludes non-shareable identity documents (GDPR)', () => {
  const state = createInitialSeedState();
  const passportFile = state.archiveFiles.find((f) => !f.shareableWithCompanies)!;
  const videoFile = state.archiveFiles.find((f) => f.shareableWithCompanies)!;

  const { pkg } = createSharePackage(
    state,
    [passportFile.id, videoFile.id],
    'Meccanica Brianza Srl',
    14
  );

  assert.deepEqual(pkg.fileIds, [videoFile.id]);
  assert.equal(pkg.fileIds.includes(passportFile.id), false);
});

test('approving an external candidate proposal creates a WhatsApp welcome thread', () => {
  const state = createInitialSeedState();
  const { nextState, createdCandidate } = submitExternalCandidate(state, {
    fullName: 'Salim Chraibi',
    role: 'Tornitore CNC',
    city: 'Tangeri',
    phone: '+212 661 889 204',
    experienceYears: '2–4 anni',
    languages: ['Francese', 'Darija'],
    passportStatus: 'Valido (> 12 mesi)',
    availability: 'Subito',
    notes: 'Tornio CNC Fanuc.',
    sourceChannel: 'Portale web pubblico',
  });

  const extProposal = nextState.proposals[0];
  assert.ok(extProposal.id.startsWith('prop_ext_'));

  const approved = resolveProposal(nextState, extProposal.id, 'approved');
  const createdThread = approved.whatsappThreads.find((t) => t.id === `wa_${createdCandidate.id}`);
  assert.ok(createdThread);
  assert.equal(createdThread!.candidateName, 'Salim Chraibi');
  assert.equal(createdThread!.messages.length, 1);
  assert.equal(createdThread!.messages[0].sender, 'agency');
});
