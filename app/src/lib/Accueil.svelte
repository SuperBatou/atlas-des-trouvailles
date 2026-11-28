<script lang="ts">
  import Icon from './Icon.svelte';

  let { onStart }: { onStart: () => void } = $props();
</script>

<section class="hero">
  <div class="hero-cluster" aria-hidden="true">
    <span class="orbit o1"><Icon name="leaf" size={34} /></span>
    <span class="orbit o2"><Icon name="feather" size={28} /></span>
    <span class="orbit o3"><Icon name="bug" size={26} /></span>
    <span class="orbit o4"><Icon name="compass" size={30} /></span>
    <span class="hero-medallion"><Icon name="binoculars" size={56} /></span>
  </div>

  <p class="eyebrow">Carnet de terrain naturaliste</p>
  <h1>L'Atlas des Trouvailles</h1>
  <p class="tagline">
    Explore de vrais espaces naturels, débusque feuilles, plumes et insectes, range tes
    trouvailles comme des cartes à collectionner et bâtis ton propre cabinet d'histoire
    naturelle.
  </p>

  <button class="cta" onclick={onStart}>
    <Icon name="map" size={18} /> Commencer l'aventure
  </button>

  <div class="pillars">
    <span><Icon name="search" size={16} /> Explorer</span>
    <span><Icon name="sparkle" size={16} /> Collectionner</span>
    <span><Icon name="herbier" size={16} /> Ranger</span>
    <span><Icon name="book" size={16} /> Apprendre</span>
  </div>
</section>

<style>
  .hero {
    min-height: 100svh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 32px 20px;
    gap: 14px;
    background:
      radial-gradient(ellipse 60% 45% at 50% 18%, rgba(217, 164, 65, 0.22), transparent 70%),
      radial-gradient(ellipse 70% 60% at 20% 85%, rgba(122, 156, 94, 0.3), transparent 65%),
      radial-gradient(ellipse 70% 60% at 85% 80%, rgba(63, 108, 130, 0.18), transparent 65%),
      linear-gradient(175deg, var(--papier) 0%, #e8dcc0 100%);
  }

  .hero-cluster {
    position: relative;
    width: 180px;
    height: 180px;
    margin-bottom: 6px;
  }
  .hero-medallion {
    position: absolute;
    inset: 0;
    margin: auto;
    width: 96px;
    height: 96px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--vert-foret);
    color: white;
    box-shadow: var(--shadow-lg);
  }
  .orbit {
    position: absolute;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: var(--papier-blanc);
    box-shadow: var(--shadow-md);
    color: var(--terre-cuite-dark);
  }
  .o1 { top: 0; left: 10px; color: var(--vert-tendre-dark); }
  .o2 { top: 10px; right: 0; color: var(--bleu-dark); }
  .o3 { bottom: 10px; right: 10px; color: var(--rarete-exceptionnel); }
  .o4 { bottom: 0; left: 0; color: var(--ambre-dark); }

  .eyebrow {
    font-family: var(--police-accent);
    font-size: 1.3rem;
    color: var(--terre-cuite-dark);
    margin: 0;
  }

  h1 {
    font-size: 2.6rem;
    margin: 0;
    max-width: 16ch;
  }

  .tagline {
    max-width: 46ch;
    color: var(--texte-doux);
    font-size: 1.05rem;
  }

  .cta {
    margin-top: 10px;
    font-size: 1.05rem;
    padding: 14px 28px;
  }

  .pillars {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px 20px;
    margin-top: 18px;
    color: var(--texte-doux);
    font-size: 0.85rem;
  }
  .pillars span {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  @media (max-width: 640px) {
    h1 {
      font-size: 2rem;
    }
    .hero-cluster {
      width: 150px;
      height: 150px;
    }
    .hero-medallion {
      width: 80px;
      height: 80px;
    }
  }
</style>
