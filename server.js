const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const axios = require('axios');
const app = express();
const PORT = 3000;

// Substitua com a sua chave da Steam
const STEAM_API_KEY = process.env.STEAM_API_KEY;


// Rota para buscar os jogos de um usuário específico
app.get('/steam/jogos/:steamId', async (req, res) => {
    const { steamId } = req.params;

    // URL oficial da API da Steam (Interface IPlayerService, método GetOwnedGames)
    const url = `http://api.steampowered.com/IPlayerService/GetOwnedGames/v0001/`;

    try {
        // Fazendo a requisição passando os parâmetros necessários na Query String
        const response = await axios.get(url, {
            params: {
            key: STEAM_API_KEY,
            steamid: steamId,
            format: 'json',
            include_appinfo: true,
            include_played_free_games: true,
            include_free_sub: true,
            skip_unvetted_apps: true,
            include_extended_appinfo: true
            }
        });

        const listaOriginal = response.data.response.games || [];

        const jogosFormatados = listaOriginal.map(jogo => {
            return {
                id: jogo.appid,
                nome: jogo.name,
                tempo_de_jogo_horas: Math.round(jogo.playtime_forever / 60),
                generos: jogo.tags ? jogo.genres.map(g => g.name) : ['Não informado']
            };
        });

        res.json({
            sucesso: true,
            quantidade_jogos: response.data.response.game_count || 0,
            jogos: jogosFormatados
        });

    } catch (error) {
        console.error('Erro ao conectar com a API da Steam:', error.message);
        
        // Tratamento básico de erro
        res.status(500).json({ 
            sucesso: false, 
            erro: 'Não foi possível buscar os jogos. Verifique o SteamID ou a sua API Key.' 
        });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor rodando com sucesso em http://localhost:${PORT}`);
});