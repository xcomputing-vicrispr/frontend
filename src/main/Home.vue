<template>
  <div class="home">
    <section class="hero">
      <div class="hero-inner">
        <h1><span class="accent">Vi</span>CRISPR</h1>
        <p class="tagline">sgRNA design for any genome — including non-model organisms.</p>
        <p class="sub">
          Upload your own FASTA + annotation, or use built-in genomes. Get sgRNA candidates
          with efficiency scores, off-target analysis, and repair prediction.
        </p>
        <div class="hero-btns">
          <router-link to="/lookUp" class="btn-primary">Start Designing</router-link>
          <router-link to="/help" class="btn-outline">How it works →</router-link>
        </div>
      </div>
    </section>

    <div class="main-content">
      <div class="notice-highlight">
        <p><strong>Custom genome upload:</strong> Sign in to upload your own FASTA + annotation, or try <strong>hg38</strong> (human) without login.</p>
      </div>
    </div>

    <footer class="footer-lite">
      <div class="footer-grid">
        <div class="footer-item">
          <h6>Genomes</h6>
          <p>More built-in reference genomes coming soon.</p>
        </div>
        <div class="footer-item">
          <h6>Contact</h6>
          <p>We are in early beta. For any inquiries or bug reports, please reach out to us at: vicrispr@gmail.com</p>
        </div>
        <div class="footer-item">
          <h6>Resources</h6>
          <router-link to="/help">Documentation</router-link>
          <a href="https://github.com/xcomputing-vicrispr" target="_blank" rel="noopener">Github</a>
        </div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
/* TỔNG THỂ */
.home {
  font-family: 'DM Sans', Arial, sans-serif;
  color: #283618;
  background: #FEFAE0;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* HERO SECTION */
.hero {
  background: #283618;
  padding: 100px 8vw 80px;
  border-radius: 0 0 40px 40px;
}
.hero-inner { max-width: 800px; }
.hero h1 {
  font-size: clamp(48px, 8vw, 72px);
  font-weight: 900;
  color: #FEFAE0;
  margin: 0 0 24px 0;
  letter-spacing: -2px;
  line-height: 1;
}
.accent { color: #DDA15E; }
.tagline {
  font-size: 22px;
  font-weight: 600;
  color: #FEFAE0;
  margin-bottom: 16px;
}
.sub {
  font-size: 16px;
  color: rgba(254,250,224,0.6);
  line-height: 1.6;
  margin-bottom: 40px;
  max-width: 550px;
}
.hero-btns { display: flex; gap: 16px; }

.btn-primary {
  padding: 14px 32px;
  background: #DDA15E;
  color: #283618;
  border-radius: 12px;
  font-weight: 700;
  text-decoration: none;
  transition: all 0.2s ease;
}
.btn-primary:hover { transform: translateY(-2px); background: #f1b36a; }

.btn-outline {
  padding: 14px 28px;
  border: 1.5px solid rgba(254,250,224,0.2);
  color: #FEFAE0;
  border-radius: 12px;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.2s;
}
.btn-outline:hover { background: rgba(254,250,224,0.1); border-color: #FEFAE0; }

/* NOTICE BOX */
.main-content {
  flex: 1;
  padding: 60px 8vw;
  display: flex;
  justify-content: center;
  align-items: flex-start;
}
.notice-highlight {
  background: white;
  border: 1px solid #e8edd0;
  padding: 24px;
  border-radius: 16px;
  max-width: 700px;
  box-shadow: 0 4px 12px rgba(40, 54, 24, 0.04);
}
.notice-highlight p { font-size: 14px; color: #606c38; margin: 0; line-height: 1.6; }

/* FOOTER - Đã chỉnh lại chuẩn đét */
.footer-lite {
  background: #f4f7e6;
  padding: 60px 8vw 30px;
  border-top: 1px solid #e0e7c1;
}
.footer-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 40px;
  max-width: 1000px;
  margin: 0 auto;
}

/* Đây là class quan trọng nhất để xuống dòng */
.footer-item {
  display: flex;
  flex-direction: column; 
  gap: 10px; /* Khoảng cách giữa các dòng */
}

.footer-item h6 {
  text-transform: uppercase;
  font-size: 11px;
  letter-spacing: 1.5px;
  color: #BC6C25;
  margin: 0 0 4px 0; /* Chỉ margin dưới một chút */
  font-weight: 800;
}

.footer-item p, .footer-item a {
  font-size: 13.5px;
  color: #606c38;
  text-decoration: none;
  line-height: 1.4;
  margin: 0;
}

.footer-item a:hover { 
  color: #BC6C25; 
  text-decoration: underline; 
}

.copyright {
  text-align: center;
  margin-top: 60px;
  font-size: 12px;
  color: #a3ad8d;
  border-top: 1px solid rgba(0,0,0,0.03);
  padding-top: 20px;
}

@media (max-width: 600px) {
  .hero { padding: 60px 6vw; text-align: center; }
  .hero-btns { justify-content: center; }
  .footer-grid { text-align: center; }
  .footer-item { align-items: center; } /* Căn giữa footer khi trên mobile */
}
</style>