<template>
  <div class="help">

    <!-- HEADER -->
    <div class="help-header">
      <h1>Documentation</h1>
      <p>How ViCRISPR works</p>
    </div>

    <div class="help-body">
      <main class="content">

        <!-- OVERVIEW -->
        <section id="overview" class="doc-section">
          <h2>Platform Overview</h2>
          <p>
            ViCRISPR is a three-phase pipeline: <strong>genome preparation</strong>,
            <strong>sgRNA search</strong>, and <strong>scoring & visualization</strong>.
            It works with any genome - standard model organisms or custom assemblies you provide.
          </p>
          <div class="phase-row">
            <div class="phase" v-for="(ph, i) in phases" :key="i">
              <div class="phase-num">Phase {{ i + 1 }}</div>
              <strong>{{ ph.title }}</strong>
              <p>{{ ph.desc }}</p>
            </div>
          </div>
        </section>

        <!-- INPUT MODES -->
        <section id="input" class="doc-section">
          <h2>Search Modes</h2>
          <table class="table">
            <thead><tr><th>Mode</th><th>Description</th></tr></thead>
            <tbody>
              <tr v-for="m in inputModes" :key="m.name">
                <td class="td-name"><code>{{ m.name }}</code></td>
                <td>{{ m.desc }}</td>
              </tr>
            </tbody>
          </table>
          <div class="callout">
            Region filters (exon, promoter, UTR) and isoform options are only available in Gene ID/Name mode. For gene ID, name or coordinate, results are based on your uploaded annotation — please verify it carefully.
          </div>
        </section>

        <!-- SETTINGS -->
        <section id="settings" class="doc-section">
          <h2>General Settings</h2>
          <table class="table">
            <thead><tr><th>Parameter</th><th>Description</th></tr></thead>
            <tbody>
              <tr v-for="p in generalParams" :key="p.name">
                <td class="td-name"><code>{{ p.name }}</code></td>
                <td>{{ p.desc }}</td>
              </tr>
            </tbody>
          </table>
        </section>

        <!-- ON-TARGET -->
        <section id="on-target" class="doc-section">
          <h2>On-target Efficiency</h2>
          <p>These scores estimate how efficiently a guide directs Cas9 to cut the intended site.</p>
          <div class="metric-list">
            <div class="metric" v-for="m in onTargetMetrics" :key="m.name">
              <div class="metric-top">
                <span class="metric-name">{{ m.name }}</span>
                <span class="badge badge-green">{{ m.type }}</span>
                <a v-if="m.ref" :href="m.ref.url" target="_blank" class="ref-link">{{ m.ref.authors }} ↗</a>
              </div>
              <p>{{ m.desc }}</p>
              <div v-if="m.range" class="metric-range">Range: <code>{{ m.range }}</code></div>
              <div v-if="m.note" class="callout warn">{{ m.note }}</div>
            </div>
          </div>
        </section>

        <!-- OFF-TARGET -->
        <section id="off-target" class="doc-section">
          <h2>Off-target Analysis</h2>
          <p>Two complementary approaches to detect and score off-target risk:</p>
          <div class="metric-list">
            <div class="metric" v-for="m in offTargetMetrics" :key="m.name">
              <div class="metric-top">
                <span class="metric-name">{{ m.name }}</span>
                <span class="badge badge-orange">{{ m.type }}</span>
                <a v-if="m.ref" :href="m.ref.url" target="_blank" class="ref-link">{{ m.ref.authors }} ↗</a>
                <a v-if="m.ref && m.ref.extra" :href="m.ref.extra.url" target="_blank" class="ref-link">{{ m.ref.extra.label }} ↗</a>
              </div>
              <p>{{ m.desc }}</p>
              <div v-if="m.range" class="metric-range">Range: <code>{{ m.range }}</code></div>
            </div>
          </div>
          <h3>Reading the mismatch column</h3>
          <p>The results table shows mismatches as <code>a–b–c–d</code> where each number is the count of off-target sites at 0, 1, 2, and 3 mismatches respectively. <strong>1–0–0–0</strong> means only the intended site was found (perfect).</p>
        </section>

        <!-- STRUCTURE -->
        <section id="structure" class="doc-section">
          <h2>RNA Secondary Structure</h2>
          <p>
            ViCRISPR uses <strong>RNAfold</strong> (ViennaRNA 2.0) to predict guide self-folding. Significant secondary structure impairs Cas9 binding.
          </p>
          <ul class="plain-list">
            <li><strong>MFE Score</strong>: Minimum Free Energy of the standalone guide. Less negative = less self-folding. Recommended: <code>&gt; −24.5 kcal/mol</code>.</li>
            <li><strong>Full dot-bracket structure</strong>: Available under "View" for each candidate, including the guide–scaffold complex.</li>
          </ul>
          <div class="callout">
            You can customise the scaffold sequence in General Settings. The default is the standard Hsu et al. 2013 tracrRNA sequence.
          </div>
        </section>

        <!-- REPAIR -->
        <section id="repair" class="doc-section">
          <h2>Repair Outcome Prediction</h2>
          <p>After Cas9 cuts, the cell repairs the break. ViCRISPR predicts the likely outcome:</p>
          <div class="metric-list">
            <div class="metric" v-for="m in repairMetrics" :key="m.name">
              <div class="metric-top">
                <span class="metric-name">{{ m.name }}</span>
                <span class="badge badge-brown">repair</span>
                <a v-if="m.ref" :href="m.ref.url" target="_blank" class="ref-link">{{ m.ref.authors }} ↗</a>
              </div>
              <p>{{ m.desc }}</p>
              <div v-if="m.note" class="callout warn">{{ m.note }}</div>
            </div>
          </div>
        </section>

        <!-- PRIMER -->
        <section id="primer" class="doc-section">
          <h2>Primer Design & Restriction Sites</h2>
          <p>
            ViCRISPR integrates <strong>Primer3</strong> to design PCR primers flanking the cut site. Customise product size, primer length, and melting temperature in the Primer Settings panel.
          </p>
          <p>
            Restriction enzyme sites are checked against ~<strong>1,600 enzymes</strong> from REBASE, prioritising those with recognition sites near the cut.
          </p>
        </section>

        <!-- GENOME-WIDE -->
        <section id="genome-wide" class="doc-section">
          <h2>Genome-wide Screening</h2>
          <p>
            For small-to-medium genomes (e.g. bacteria), ViCRISPR can screen all possible sgRNAs across the full assembly using pipeline:
          </p>
          <div class="gw-steps">
            <div class="gw-step" v-for="(s, i) in gwSteps" :key="i">
              <div class="gw-num">{{ i + 1 }}</div>
              <div>
                <strong>{{ s.title }}</strong>
                <p>{{ s.desc }}</p>
              </div>
            </div>
          </div>
          <div class="callout">
            Results are automatically emailed when the pipeline finishes. Genome-wide runs may take several minutes.
          </div>
        </section>

        <!-- RESULTS TABLE -->
        <section id="results" class="doc-section">
          <h2>Results Table</h2>
          <p>Candidates are sorted by mismatch profile (fewest off-targets first). Each column:</p>
          <table class="table">
            <thead><tr><th>Column</th><th>Description</th></tr></thead>
            <tbody>
              <tr v-for="col in resultCols" :key="col.name">
                <td class="td-name"><code>{{ col.name }}</code></td>
                <td>{{ col.desc }}</td>
              </tr>
            </tbody>
          </table>
          <div class="callout">
            Click <strong>View</strong> on any row to open the full detail panel.
          </div>
        </section>

        <div class="contact-line">
          Having trouble or found a bug? Please reach out at
          <a href="mailto:vicrispr@gmail.com">vicrispr@gmail.com</a>
        </div>

      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

const activeSection = ref('overview')

const sections = [
  { id: 'overview',    label: 'Overview' },
  { id: 'input',       label: 'Search Modes' },
  { id: 'settings',    label: 'General Settings' },
  { id: 'on-target',   label: 'On-target Efficiency' },
  { id: 'off-target',  label: 'Off-target Analysis' },
  { id: 'structure',   label: 'RNA Secondary Structure' },
  { id: 'repair',      label: 'Repair Outcome' },
  { id: 'primer',      label: 'Primer Design' },
  { id: 'genome-wide', label: 'Genome-wide' },
  { id: 'results',     label: 'Results Table' },
  { id: 'tips',        label: 'Best Practices' },
]

const scrollTo = (id: string) => {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  activeSection.value = id
}

const handleScroll = () => {
  for (const s of [...sections].reverse()) {
    const el = document.getElementById(s.id)
    if (el && el.getBoundingClientRect().top <= 100) {
      activeSection.value = s.id
      break
    }
  }
}

onMounted(() => window.addEventListener('scroll', handleScroll))
onUnmounted(() => window.removeEventListener('scroll', handleScroll))

const phases = [
  { title: 'Genome Preparation', desc: 'Upload FASTA + annotation once. System builds Bowtie index, .2bit file and SQLite DB and some others.' },
  { title: 'Target Query', desc: 'Search by gene ID, coordinates or FASTA. Apply region and isoform filters.' },
  { title: 'Scoring & Visualization', desc: 'Each candidate is scored for efficiency, off-target risk, secondary structure and repair outcomes.' },
]

const inputModes = [
  { name: 'Gene ID / Name', desc: 'Search using a gene ID or gene name. Supports region filtering (exon, CDS, promoter, UTR) and isoform intersection/union.' },
  { name: 'Coordinates', desc: 'Provide chromosome name + start/stop positions. Useful when you know the exact genomic locus.' },
  { name: 'FASTA', desc: 'Paste any DNA sequence. No annotation required - good for custom inserts or synthetic sequences.' },
]

const generalParams = [
  { name: 'Target region', desc: "CDS, All exons, 5'UTR, 3'UTR, or Promoter (configurable left/right flanking window)." },
  { name: 'Restrict targeting', desc: 'Allow flanking regions around exon boundaries, or require targets to lie completely within exons.' },
  { name: 'Isoform consensus', desc: 'Intersection = only guides present in all isoforms. Union = any isoform.' },
  { name: 'GC content', desc: 'Filter candidates outside a min–max GC% window. Default: 10–90%.' },
  { name: 'sgRNA length', desc: 'Spacer length 16–23 nt. Default: 20 nt.' },
  { name: 'PAM', desc: 'NGG, NNGRRT, TTTV and others pre-set; or enter a custom IUPAC sequence.' },
  { name: 'RNA Scaffold', desc: 'tracrRNA scaffold appended to the spacer, used for secondary structure prediction.' },
]

const onTargetMetrics = [
  {
    name: 'Rule Set 2 (Azimuth)',
    type: 'efficiency',
    desc: 'ML model trained on SpCas9 knockout screens. Uses 30 nt context around the cut site: 4 bp upstream + 20 bp spacer + 3 bp PAM + 3 bp downstream.',
    range: '0 – 1 (higher = better)',
    note: 'Only valid for NGG PAM; model was trained exclusively on SpCas9-NGG data.',
    ref: { authors: 'Doench et al. 2016', url: 'https://pubmed.ncbi.nlm.nih.gov/26780180/' }
  },
  {
    name: 'Rule Set 3',
    type: 'efficiency',
    desc: 'Updated model using Hsu-TRACRNA sequences',
    range: '−2 – 2 (higher = better)',
    note: 'Same 30 nt context required. NGG PAM recommended.',
    ref: { authors: 'DeWeirdt et al. 2022', url: 'https://www.nature.com/articles/s41467-022-33024-2' }
  },
  {
    name: 'GC Content',
    type: 'filter',
    desc: '% of G/C in the 20 nt spacer. Extreme values (< 25% or > 75%) correlate with reduced efficiency.',
    range: '0 – 100%',
    note: null,
    ref: null
  },
]

const offTargetMetrics = [
  {
    name: 'Mismatch count (Bowtie)',
    type: 'specificity',
    desc: 'Bowtie aligns the guide against the full genome allowing up to 3 mismatches and reports the number of hits at each mismatch level (0, 1, 2, 3).',
    range: 'Integer counts per mismatch level',
    ref: null
  },
  {
    name: 'CFD Score',
    type: 'specificity',
    desc: 'Cutting Frequency Determination. Aggregates position-weighted mismatch penalties to estimate total off-target probability, normalised to [0, 1] following the CRISPOR Manual methodology.',
    range: '0 – 1 (lower = fewer predicted off-targets)',
    ref: {
      authors: 'Doench et al. 2016',
      url: 'https://pubmed.ncbi.nlm.nih.gov/26780180/',
      extra: { label: 'CRISPOR Manual', url: 'https://blogs.otago.ac.nz/crispr/files/2020/01/CRISPOR-manual.pdf' }
    }
  },
]

const repairMetrics = [
  {
    name: 'Lindel',
    type: 'repair',
    desc: 'Neural-network model. Given 30 bp context around the cut, predicts frequency distribution of each insertion and deletion outcome after repair.',
    note: 'Only available for NGG PAM (SpCas9 training data).',
    ref: { authors: 'Chen et al. 2019', url: 'https://academic.oup.com/nar/article/47/15/7989/5511473' }
  },
  {
    name: 'Microhomology Score',
    type: 'repair',
    desc: 'Identifies microhomology arms flanking the cut site and estimates MMEJ-mediated frameshift probability',
    note: null,
    ref: { authors: 'Bae et al. 2014', url: 'https://www.nature.com/articles/nmeth.3015' }
  },
]

const gwSteps = [
  { title: 'Index Build', desc: 'All sgRNAs in the genome are enumerated, one-hot encoded, and loaded into a FAISS BinaryFlat index.' },
  { title: 'Seed Filtering', desc: 'Guides with non-unique seed sequences are discarded early to remove high off-target risk candidates.' },
  { title: 'Hamming Off-target Check', desc: 'Remaining guides are queried against the FAISS index. Any guide whose second-nearest neighbour is within the Hamming threshold is removed.' },
  { title: 'TSS Mapping', desc: 'Surviving guides are mapped to gene Transcription Start Sites within the upstream/downstream window you specify.' },
]

const resultCols = [
  { name: 'Target Sequence', desc: "20 nt spacer (5'-3')." },
  { name: 'Location', desc: 'Chromosome + position of the cut site on the reference genome.' },
  { name: 'Strand', desc: 'Sense (+) or antisense (−) strand.' },
  { name: 'GC Content', desc: '% G/C in the spacer.' },
  { name: 'Self-complementary', desc: 'Predicted secondary structure risk from RNAfold.' },
  { name: 'Mismatch (0-1-2-3)', desc: 'Off-target site counts at each mismatch level. Table is sorted ascending by this column.' },
  { name: 'View', desc: 'Opens the full per-guide panel with structure, visual, score,...' },
]

const tips = [
  { title: 'Prefer GC 40–70%', desc: 'Guides in this range consistently show better efficiency across multiple prediction models.' },
  { title: 'Check MFE > −24.5 kcal/mol', desc: 'Highly negative MFE means the guide folds on itself, which reduces Cas9 binding efficiency.' },
  { title: 'Use Intersection mode for knockouts', desc: 'Only guides present in all isoforms will disrupt every transcript of the gene.' },
  { title: 'Target early exons', desc: 'Guides in the first 30% of the coding sequence maximise the chance of producing a loss-of-function allele.' },
  { title: 'Avoid any 0-mismatch off-targets', desc: 'Even one 0-mm off-target means Cas9 will cut at two places in the genome.' },
  { title: 'Validate experimentally', desc: 'Computational scores are predictions, not guarantees. Always confirm top candidates in your experimental system.' },
]
</script>

<style scoped>
.help {
  font-family: 'DM Sans', Arial, sans-serif;
  background: #FEFAE0;
  color: #283618;
  min-height: 100vh;
}

.help-header {
  background: #283618;
  padding: 60px 8vw 52px;
  border-radius: 0 0 20px 20px;
}

.help-header h1 {
  font-size: clamp(28px, 4vw, 42px);
  font-weight: 900;
  color: #FEFAE0;
  margin: 0 0 10px 0;
  line-height: 1.1;
}

.help-header p {
  font-size: 16px;
  color: rgba(254,250,224,0.7);
  margin: 0;
  line-height: 1.5;
}

.help-body {
  display: flex;
  justify-content: center;
  padding: 48px 5vw 80px;
}

.content {
  width: 100%;
  max-width: 900px;
  min-width: 0;
}

/* SECTIONS */
.doc-section {
  margin-bottom: 64px;
  scroll-margin-top: 72px;
}

.doc-section h2 {
  font-size: 22px;
  font-weight: 800;
  color: #283618;
  margin: 0 0 14px 0;
  padding-bottom: 10px;
  border-bottom: 2px solid #e8edd0;
}

.doc-section h3 {
  font-size: 16px;
  font-weight: 700;
  color: #283618;
  margin: 28px 0 10px 0;
}

.doc-section p {
  font-size: 14px;
  color: #4a5a30;
  line-height: 1.75;
  margin: 0 0 12px 0;
}

/* PHASES */
.phase-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-top: 18px;
}

.phase {
  background: white;
  border: 1.5px solid #e8edd0;
  border-radius: 8px;
  padding: 16px 18px;
}

.phase-num {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  color: #BC6C25;
  margin-bottom: 4px;
}

.phase strong {
  display: block;
  font-size: 13px;
  color: #283618;
  margin-bottom: 6px;
}

.phase p {
  font-size: 12px;
  color: #606C38;
  line-height: 1.6;
  margin: 0;
}

/* TABLE */
.table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
  margin-top: 14px;
  border-radius: 8px;
  overflow: hidden;
  border: 1.5px solid #e8edd0;
}

.table thead {
  background: #283618;
  color: #FEFAE0;
}

.table th {
  padding: 10px 14px;
  text-align: left;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.8px;
}

.table td {
  padding: 10px 14px;
  border-bottom: 1px solid #e8edd0;
  color: #4a5a30;
  line-height: 1.55;
  vertical-align: top;
}

.table tbody tr:last-child td { border-bottom: none; }
.table tbody tr:nth-child(even) { background: rgba(254,250,224,0.5); }

.td-name code {
  font-family: 'Courier New', monospace;
  font-size: 12px;
  color: #BC6C25;
  background: rgba(188,108,37,0.08);
  padding: 2px 6px;
  border-radius: 3px;
  white-space: nowrap;
}

/* CALLOUT */
.callout {
  background: rgba(221,161,94,0.1);
  border-left: 3px solid #DDA15E;
  padding: 10px 14px;
  font-size: 13px;
  color: #4a5a30;
  line-height: 1.6;
  margin-top: 14px;
  border-radius: 0 6px 6px 0;
}

.callout.warn {
  background: rgba(188,108,37,0.07);
  border-left-color: #BC6C25;
  margin-top: 8px;
}

/* METRIC LIST */
.metric-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 14px;
}

.metric {
  background: white;
  border: 1.5px solid #e8edd0;
  border-radius: 8px;
  padding: 16px 18px;
}

.metric-top {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}

.metric-name {
  font-size: 15px;
  font-weight: 700;
  color: #283618;
}

.badge {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  padding: 2px 8px;
  border-radius: 100px;
}

.badge-green  { background: rgba(96,108,56,0.12);  color: #606C38; }
.badge-orange { background: rgba(188,108,37,0.12); color: #BC6C25; }
.badge-brown  { background: rgba(40,54,24,0.09);   color: #283618; }

/* REF LINK */
.ref-link {
  font-size: 11px;
  font-weight: 600;
  color: #BC6C25;
  text-decoration: none;
  border: 1px solid rgba(188,108,37,0.3);
  border-radius: 4px;
  padding: 2px 7px;
  transition: background 0.15s, border-color 0.15s;
  white-space: nowrap;
}

.ref-link:hover {
  background: rgba(188,108,37,0.08);
  border-color: #BC6C25;
}

.metric p {
  font-size: 13px;
  color: #4a5a30;
  line-height: 1.7;
  margin: 0 0 6px 0;
}

.metric-range {
  font-size: 12px;
  color: #606C38;
}

.metric-range code {
  font-family: 'Courier New', monospace;
  background: rgba(96,108,56,0.08);
  padding: 1px 5px;
  border-radius: 3px;
}

/* PLAIN LIST */
.plain-list {
  list-style: none;
  padding: 0;
  margin: 12px 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.plain-list li {
  font-size: 14px;
  color: #4a5a30;
  line-height: 1.65;
  padding-left: 16px;
  position: relative;
}

.plain-list li::before {
  content: '–';
  position: absolute;
  left: 0;
  color: #DDA15E;
  font-weight: 700;
}

/* GENOME-WIDE STEPS */
.gw-steps {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 14px;
}

.gw-step {
  display: flex;
  gap: 14px;
  align-items: flex-start;
  background: white;
  border: 1.5px solid #e8edd0;
  border-radius: 8px;
  padding: 14px 16px;
}

.gw-num {
  flex-shrink: 0;
  width: 26px;
  height: 26px;
  background: #283618;
  color: #FEFAE0;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 12px;
  margin-top: 2px;
}

.gw-step strong {
  display: block;
  font-size: 13px;
  color: #283618;
  margin-bottom: 3px;
}

.gw-step p {
  font-size: 12px;
  color: #606C38;
  margin: 0;
  line-height: 1.6;
}

/* TIPS */
.tips-list {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-top: 14px;
}

.tip {
  background: white;
  border: 1.5px solid #e8edd0;
  border-radius: 8px;
  padding: 16px 18px;
}

.tip strong {
  display: block;
  font-size: 13px;
  color: #283618;
  margin-bottom: 5px;
  font-weight: 700;
}

.tip p {
  font-size: 13px;
  color: #606C38;
  line-height: 1.6;
  margin: 0;
}

/* CONTACT */
.contact-line {
  margin-top: 48px;
  padding-top: 24px;
  border-top: 1px solid #e8edd0;
  font-size: 13px;
  color: #606C38;
  text-align: center;
  line-height: 1.6;
}

.contact-line a {
  color: #BC6C25;
  font-weight: 600;
  text-decoration: none;
}

.contact-line a:hover { text-decoration: underline; }

/* RESPONSIVE */
@media (max-width: 900px) {
  .phase-row { grid-template-columns: 1fr; }
  .tips-list { grid-template-columns: 1fr; }
}

@media (max-width: 600px) {
  .help-header { padding: 40px 5vw 36px; }
  .help-body { padding: 32px 5vw 60px; }
}
</style>