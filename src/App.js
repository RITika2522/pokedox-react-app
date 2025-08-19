import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  // State variables using the useState hook
  const [pokemons, setPokemons] = useState([]);
  const [basePokemons, setBasePokemons] = useState([]);
  const [evolutionChains, setEvolutionChains] = useState({});
  const [apiUrl] = useState('https://pokeapi.co/api/v2/pokemon?limit=120');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedPokemon, setSelectedPokemon] = useState(null);
  const [typeFilter, setTypeFilter] = useState("");

  useEffect(() => {
    const fetchPokemons = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(apiUrl);
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const data = await response.json();

        setTotalCount(data.count);

        const detailPromises = data.results.map(p => fetch(p.url).then(res => res.json()));
        const pokemonDetails = await Promise.all(detailPromises);
        setPokemons(pokemonDetails);

        // Fetch evolution chains for each Pokémon
        const evoPromises = pokemonDetails.map(pokemon =>
          fetch(pokemon.species.url)
            .then(res => res.json())
            .then(speciesData => fetch(speciesData.evolution_chain.url))
            .then(res => res.json())
        );
        const evoChains = await Promise.all(evoPromises);

        // Map evolution chains by base species name
        const evoMap = {};
        evoChains.forEach(chain => {
          let evo = chain.chain;
          const evoList = [];
          while (evo) {
            evoList.push(evo.species.name);
            evo = evo.evolves_to[0];
          }
          evoMap[chain.chain.species.name] = evoList;
        });
        setEvolutionChains(evoMap);

        // Only show base Pokémon (first in chain)
        const baseNames = Object.keys(evoMap);
        const baseList = pokemonDetails.filter(p => baseNames.includes(p.name));
        setBasePokemons(baseList);
      } catch (e) {
        console.error("Failed to fetch pokemon data:", e);
        setError('❌ Failed to load Pokémon. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchPokemons();
  }, [apiUrl]);

  const handleNextPage = () => {
    if (page < totalPages) {
      setPage(prev => prev + 1);
    }
  };

  const handlePrevPage = () => {
    if (page > 1) {
      setPage(prev => prev - 1);
    }
  };

  // Filter base pokemons by search term
  const filteredPokemons = basePokemons.filter(pokemon => {
    const matchesSearch = pokemon.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter
      ? pokemon.types.some(t => t.type.name === typeFilter)
      : true;
    return matchesSearch && matchesType;
  });

  const pageSize = 3;
  const totalPages = Math.ceil(filteredPokemons.length / pageSize);

  // Paginate filteredPokemons
  const paginatedPokemons = filteredPokemons.slice((page-1)*pageSize, page*pageSize);

  return (
    <div className="App">
      <header className="navbar" style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.5rem 2vw', background: 'linear-gradient(90deg, #ef5350 60%, #3b4cca 100%)', color: 'white', boxShadow: '0 2px 8px rgba(60,64,198,0.08)', position: 'sticky', top: 0, zIndex: 10}}>
        <h1 style={{margin: 0, fontSize: '2.4rem', fontWeight: 800, letterSpacing: '2px', textShadow: '0 2px 8px #3b4cca44', flex: '0 0 auto'}}>Pokedox</h1>
        <nav style={{display: 'flex', gap: '1.2rem', alignItems: 'center', flex: '1 1 auto', justifyContent: 'center'}}>
          <a href="#" className="nav-link" onClick={e => {e.preventDefault(); setTypeFilter(""); setSearchTerm(""); setPage(1);}}>Home</a>
          <a href="#" className="nav-link fire-link" onClick={e => {e.preventDefault(); setTypeFilter('fire');}}>Fire</a>
          <a href="#" className="nav-link water-link" onClick={e => {e.preventDefault(); setTypeFilter('water');}}>Water</a>
          <a href="#" className="nav-link grass-link" onClick={e => {e.preventDefault(); setTypeFilter('grass');}}>Grass</a>
        </nav>
        <div className="search-bar-container" style={{flex: '0 0 auto', marginLeft: '2rem'}}>
          <input
            type="text"
            className="search-bar"
            placeholder="Search Pokémon..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={{padding: '0.7rem 1.2rem', borderRadius: '8px', border: 'none', fontSize: '1.1rem', background: '#f8fafc', color: '#333', boxShadow: '0 2px 8px rgba(60,64,198,0.08)', outline: 'none', minWidth: '220px', maxWidth: '350px', width: '100%'}}
          />
        </div>
      </header>
      <main>
        {loading && <div className="loader">Loading Pokémon... ⏳</div>}
        {error && <div className="error-message">{error}</div>}
        {!loading && !error && (
          <>
            <div className="pokemon-container" style={{display: 'flex', justifyContent: 'center', gap: '2.2rem', width: '95vw', maxWidth: '100%', margin: '2rem 0', padding: '0 2vw'}}>
              {paginatedPokemons.length > 0 ? (
                paginatedPokemons.map(pokemon => (
                  <div key={pokemon.id} className="pokemon-card" onClick={() => setSelectedPokemon(pokemon)} style={{cursor: 'pointer', flex: '1 1 0', maxWidth: '400px', minWidth: '280px', height: '480px', background: 'white', borderRadius: '18px', padding: '2.5rem 1.5rem 2rem 1.5rem', boxShadow: '0 6px 24px rgba(60, 64, 198, 0.12)', position: 'relative', overflow: 'hidden', border: '2px solid #e3e3e3', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
                    <img src={pokemon.sprites.front_default} alt={pokemon.name} style={{width: 220, height: 320, objectFit: 'contain', marginBottom: '1rem', filter: 'drop-shadow(0 2px 8px #ef535088)'}} />
                    <h2 style={{fontSize: '1.6rem', margin: '1rem 0 0', textTransform: 'capitalize', color: '#3b4cca', fontWeight: 700, letterSpacing: '1px'}}>{pokemon.name}</h2>
                  </div>
                ))
              ) : (
                <div className="error-message">No Pokémon found.</div>
              )}
            </div>
            {/* Modal for advanced Pokémon details with slider */}
            {selectedPokemon && (
              <PokemonEvolutionModal
                selectedPokemon={selectedPokemon}
                evolutionChains={evolutionChains}
                onClose={() => setSelectedPokemon(null)}
              />
            )}
            <div className="pagination-controls">
              <button onClick={handlePrevPage} disabled={page === 1}>
                ⏪ Previous
              </button>
              <button onClick={handleNextPage} disabled={page === totalPages}>
                Next ⏩
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

// Modal component for evolution slider
function PokemonEvolutionModal({ selectedPokemon, evolutionChains, onClose }) {
  const [currentIdx, setCurrentIdx] = React.useState(0);
  const [evoDetails, setEvoDetails] = React.useState([]);
  const baseName = Object.keys(evolutionChains).find(base => evolutionChains[base].includes(selectedPokemon.name));
  const evoNames = baseName ? evolutionChains[baseName] : [selectedPokemon.name];

  React.useEffect(() => {
    // Fetch details for all evolutions
    Promise.all(
      evoNames.map(name => fetch(`https://pokeapi.co/api/v2/pokemon/${name}`).then(res => res.json()))
    ).then(setEvoDetails);
  }, [selectedPokemon]);

  const currentPokemon = evoDetails[currentIdx] || selectedPokemon;

  return (
    <div className="pokemon-modal" style={{position: 'fixed', top:0, left:0, width:'100vw', height:'100vh', background:'rgba(0,0,0,0.5)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:100}} onClick={onClose}>
      <div style={{background:'#fff', borderRadius:16, padding:'2rem', minWidth:320, maxWidth:400, boxShadow:'0 8px 32px #33333344', position:'relative'}} onClick={e => e.stopPropagation()}>
        <button style={{position:'absolute', top:12, right:12, background:'#ef5350', color:'#fff', border:'none', borderRadius:8, padding:'0.5rem 1rem', cursor:'pointer'}} onClick={onClose}>Close</button>
        <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1rem'}}>
          <button onClick={() => setCurrentIdx(i => Math.max(i-1,0))} disabled={currentIdx===0} style={{fontSize:'1.5rem', background:'none', border:'none', cursor:'pointer'}}>&lt;</button>
          <img src={currentPokemon.sprites?.other['official-artwork']?.front_default || currentPokemon.sprites?.front_default} alt={currentPokemon.name} style={{width:180, height:180}} />
          <button onClick={() => setCurrentIdx(i => Math.min(i+1, evoDetails.length-1))} disabled={currentIdx===evoDetails.length-1} style={{fontSize:'1.5rem', background:'none', border:'none', cursor:'pointer'}}>&gt;</button>
        </div>
        <h2 style={{textTransform:'capitalize', color:'#3b4cca', textAlign:'center'}}>{currentPokemon.name}</h2>
        <div style={{marginTop:'1rem'}}>
          <strong>Types:</strong> {currentPokemon.types?.map(t => t.type.name).join(', ')}<br/>
          <strong>Height:</strong> {currentPokemon.height} dm<br/>
          <strong>Weight:</strong> {currentPokemon.weight} hg<br/>
          <strong>Abilities:</strong> {currentPokemon.abilities?.map(a => a.ability.name).join(', ')}
        </div>
        <div style={{marginTop:'1rem', textAlign:'center'}}>
          <span>Evolution {currentIdx+1} of {evoDetails.length}</span>
        </div>
      </div>
    </div>
  );
}

export default App;