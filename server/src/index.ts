import 'dotenv/config'
import { createApp } from './app.js'

const port = Number(process.env.PORT || 5000)
const app = createApp()

app.listen(port, () => {
  console.log(`Tamil Competitions Hub API listening on http://localhost:${port}`)
})
