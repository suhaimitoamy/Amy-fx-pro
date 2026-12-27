// PWA guest data must not reuse personal storage from legacy Pages apps on the same origin.
export const guestPrefix='amyfx.pwa.guest.v1.';
const personalKeys=/tradingLibraryManager\.[A-Za-z0-9_.-]+|amy_journal_entries|amy_journal_drafts|amy_mapping_journal_prefill_v1|amy\.sim\.(?:changed|deleted\.)|amy_fx_trading_practice_v1|amy\.practice\.v1\.|amy\.backtest\.(?:sessions|active_session|exportedJournalIds)\.v1|amy_sim_positions_v1|amy_sim_cashflows_v1|amy_daily_loss_guard_v1|amyfx\.discipline\.reminder\.(?:last\.)?v1|amy_habits_v2|amy_discipline_start_date|amy_completed_dates_v2|amy_github_sync_config_v1|amy_cloud_video_config_v1/g;
export function isolatePersonalStorage(text){return text.replace(personalKeys,key=>guestPrefix+key)}
export const disabledCloudSync='/* Personal cloud sync is disabled for the public PWA. No private backup is loaded or uploaded. */\n';
