// Controllers return a value (sent as JSON) or handle the response themselves
export const handle = fn => async (req, res, next) => {
  try {
    const data = await fn(req, res)
    if (data !== undefined) res.json(data)
  } catch (e) { next(e) }
}
export const errorHandler = (err, req, res, next) =>
  res.headersSent ? next(err) : res.status(err.status || 400).json({error: err.message, code: err.code})
