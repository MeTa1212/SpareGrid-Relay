export function check(ok, message = "Invalid input", status = 400) {
  if (!ok) throw Object.assign(new Error(message), { status });
}
