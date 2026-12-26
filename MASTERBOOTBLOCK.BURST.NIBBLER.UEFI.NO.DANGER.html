# masterbootblock_burst_nibbler_uefi_no_danger.gd
# Copyright 2026 iki1uc proprietär
# Funktion ist Name, Name ist Funktion
class_name MasterbootblockBurstNibblerUefiNoDanger
extends Node

const NAME := "MASTERBOOTBLOCK.BURST.NIBBLER.UEFI.NO.DANGER"
const UEFI := "NO.DANGER"
const HALT := "ZIEL"

func masterbootblock_burst_nibbler_uefi_no_danger(text: String, burst_groesse: int = 9) -> Dictionary:
	var bytes := text.to_utf8_buffer()
	var nibbles: Array[int] = []
	for b in bytes:
		nibbles.append(b >> 4)
		nibbles.append(b & 15)
	var bursts: Array = []
	var i := 0
	while i < nibbles.size():
		bursts.append(nibbles.slice(i, mini(i + burst_groesse, nibbles.size())))
		i += burst_groesse
	return {
		"name": NAME,
		"uefi": UEFI,
		"signal": HALT,
		"schreiben": false,
		"echte_platte": false,
		"nibbles": nibbles,
		"bursts": bursts,
	}

func _ready() -> void:
	var ergebnis := masterbootblock_burst_nibbler_uefi_no_danger("ODO SEIN UDO", 9)
	print(NAME, " · UEFI ", UEFI, " · HALT=", HALT)
	print("Nibble: ", ergebnis["nibbles"])
