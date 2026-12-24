partdown 3
assembly "Click mechanism" {
  use seat = part("switch_seat.part")
  use housing = part("mx_housing.part")
  use stem = part("mx_stem.part")
  use socket = part("stem_socket.part")
  joint clipped_in = fixed(seat.seat, housing.seat, same_way: true)
  // the click: 4 mm down
  joint press = prismatic(housing.seat, stem.seat, same_way: true, limit: -4..0 mm)
  frame on_stem = place(origin: [0, 0, 6.5 mm], z: [0, 0, 1], x: [1, 0, 0])
  joint pushed_on = fixed(stem.seat, socket.foot, same_way: true, offset_a: place(origin: [0, 0, 6.5 mm], z: [0, 0, 1], x: [1, 0, 0]))
  check no_collisions()
}
