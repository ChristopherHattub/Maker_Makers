partdown 3
assembly "Nut test" {
  use bolt = part("bolt.part")
  use nut = part("nut.part")
  joint screw = cylindrical(bolt.seat, nut.seat, same_way: true, pitch: 2.5 mm, limit: 0..360 deg, offset_a: place(origin: [0, 0, 5.7 mm], z: [0, 0, 1], x: [1, 0, 0]))
  check no_collisions()
}
