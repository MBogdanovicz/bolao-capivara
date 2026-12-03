import { Link } from 'react-router'
import { champions, endedOnLabel, joinNames, podium } from '../../lib/finale'
import type { Ended } from './context'

export type FinalRow = { user_id: string; nickname: string; avatar_url: string | null; total_points: number; exact_scores: number; position: number }

type Props = {
  poolId: string
  rows: FinalRow[]
  ended: Ended
  userId: string
  isOwner: boolean
  sharing: boolean
  copied: boolean
  onShare: () => void
}

// Top of the Ranking tab once the season is over: the champion, the podium and
// where the user finished. Provisional while bonus questions wait for an answer.
export default function FinalCard({ poolId, rows, ended, userId, isOwner, sharing, copied, onShare }: Props) {
  const winners = champions(rows)
  const settled = ended.pendingBonus === 0
  const me = rows.find((r) => r.user_id === userId)
  const iWon = winners.some((w) => w.user_id === userId)
  const names = joinNames(winners.map((w) => w.nickname))

  return (
    <section className={`final${iWon ? ' final-won' : ''}`} aria-labelledby="final-title">
      <p className="final-kicker">
        <span>🏁 Campeonato encerrado</span>
        <span>{endedOnLabel(ended.at)}</span>
      </p>

      {winners.length > 0 ? (
        <>
          <Trophy />
          <p className="final-label">{settled ? (winners.length > 1 ? 'Campeões do bolão' : 'Campeão do bolão') : 'Liderando o resultado provisório'}</p>
          <h2 id="final-title" className="final-champion">{names}</h2>
          <p className="final-sub">
            {winners[0].total_points} pts · {winners[0].exact_scores} {winners[0].exact_scores === 1 ? 'placar exato' : 'placares exatos'}
          </p>

          <ol className="podium" aria-label="Pódio">
            {podium(rows).map(({ row, step }) => (
              <li key={row.user_id} className={`step-${step}${row.user_id === userId ? ' me' : ''}`}>
                <Avatar row={row} />
                <span className="podium-name">{row.nickname}</span>
                <span className="podium-points">{row.total_points} pts</span>
                <span className="podium-block"><span>{row.position}º</span></span>
              </li>
            ))}
          </ol>
        </>
      ) : (
        <h2 id="final-title" className="final-champion">Fim de campeonato</h2>
      )}

      {me && (
        <p className="final-me">
          {iWon ? `Parabéns! Você ${settled ? 'é' : 'está em 1º no resultado provisório e pode ser'} ${winners.length > 1 ? 'um dos campeões' : 'o campeão'} do bolão.`
            : me.position <= 3 ? `Você ficou em ${me.position}º lugar, no pódio, com ${me.total_points} pts.`
            : `Você terminou em ${me.position}º de ${rows.length}, com ${me.total_points} pts.`}
        </p>
      )}

      {!settled && (
        <p className="final-pending">
          Resultado provisório: {ended.pendingBonus === 1 ? 'falta a resposta oficial de 1 pergunta bônus' : `faltam as respostas oficiais de ${ended.pendingBonus} perguntas bônus`}, e o ranking ainda pode mudar.
          {isOwner && <> <Link to={`/bolao/${poolId}/bonus`}>Definir respostas</Link></>}
        </p>
      )}

      {rows.length > 0 && (
        <button type="button" disabled={sharing} onClick={onShare}>
          {sharing ? 'Gerando imagem…' : settled ? 'Compartilhar resultado final' : 'Compartilhar resultado provisório'}
        </button>
      )}
      {copied && <p className="final-copied">Imagem copiada também: é só colar na conversa.</p>}
    </section>
  )
}

function Avatar({ row }: { row: FinalRow }) {
  return row.avatar_url ? (
    <img className="podium-avatar" src={row.avatar_url} alt="" referrerPolicy="no-referrer" />
  ) : (
    <span className="podium-avatar initial" aria-hidden="true">{row.nickname.slice(0, 1).toUpperCase()}</span>
  )
}

function Trophy() {
  return (
    <svg className="trophy" viewBox="0 0 64 64" aria-hidden="true">
      <path fill="currentColor" d="M18 6h28v6h10v6c0 8-6 14-13 15-2 5-5 8-8 9v8h8a3 3 0 0 1 3 3v5H18v-5a3 3 0 0 1 3-3h8v-8c-3-1-6-4-8-9C14 32 8 26 8 18v-6h10V6Zm0 12h-4c0 5 2 8 5 9-1-3-1-6-1-9Zm28 0c0 3 0 6-1 9 3-1 5-4 5-9h-4Z" />
      <path fill="rgb(255 255 255 / 0.35)" d="M24 11h4v14c0 3 1 6 2 8-4-1-6-5-6-9V11Z" />
    </svg>
  )
}
