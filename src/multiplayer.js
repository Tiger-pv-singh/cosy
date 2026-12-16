import Peer from 'peerjs';
import * as THREE from 'three';
import { createAvatar, DEFAULT_APPEARANCE } from './avatar.js';
import { createCar } from './car.js';

const ROOM_PREFIX = 'meadowsnap-room-';
const SEND_INTERVAL_MS = 66; // ~15 Hz
const PEER_OPTIONS = {
  debug: 0,
  pingInterval: 5000,
  config: {
    iceCandidatePoolSize: 6,
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' },
      { urls: 'stun:stun.cloudflare.com:3478' },
      {
        urls: 'turn:openrelay.metered.ca:80',
        username: 'openrelayproject',
        credential: 'openrelayproject',
      },
      {
        urls: 'turn:openrelay.metered.ca:443',
        username: 'openrelayproject',
        credential: 'openrelayproject',
      },
      {
        urls: 'turn:openrelay.metered.ca:443?transport=tcp',
        username: 'openrelayproject',
        credential: 'openrelayproject',
      },
    ],
  },
};
const _tmpPos = new THREE.Vector3();
const _tmpCarPos = new THREE.Vector3();
const _tmpDronePos = new THREE.Vector3();
const _tmpSeat = new THREE.Vector3();
const _yAxis = new THREE.Vector3(0, 1, 0);

function lerpAngle(a, b, t) {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

function makeNameTagSprite(text) {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'rgba(18, 28, 22, 0.78)';
  ctx.beginPath();
  ctx.roundRect(16, 10, 288, 44, 22);
  ctx.fill();
  ctx.strokeStyle = 'rgba(218, 238, 220, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = '#f5f2e9';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(text || 'Ranger').slice(0, 18), 160, 33);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.75, 0.35, 1);
  sprite.position.set(0, 2.25, 0);
  return {
    sprite,
    setText(nextText) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'rgba(18, 28, 22, 0.78)';
      ctx.beginPath();
      ctx.roundRect(16, 10, 288, 44, 22);
      ctx.fill();
      ctx.strokeStyle = 'rgba(218, 238, 220, 0.35)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#f5f2e9';
      ctx.fillText(String(nextText || 'Ranger').slice(0, 18), 160, 33);
      tex.needsUpdate = true;
    },
    dispose() {
      tex.dispose();
      mat.dispose();
    },
  };
}

function createRemoteDroneMesh() {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x262a31, roughness: 0.35, metalness: 0.45 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xe86c2f, roughness: 0.3 });
  const rotorMat = new THREE.MeshStandardMaterial({ color: 0x99a3b0, roughness: 0.25, transparent: true, opacity: 0.7 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.36), bodyMat);
  group.add(body);
  const topAccent = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.025, 0.22), accentMat);
  topAccent.position.y = 0.05;
  group.add(topAccent);

  const rotors = [];
  for (const [ax, az] of [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.025, 0.32), bodyMat);
    arm.position.set(ax * 0.5, 0, az * 0.5);
    arm.rotation.y = Math.atan2(ax, az);
    group.add(arm);

    const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.01, 10), rotorMat);
    rotor.position.set(ax, 0.04, az);
    group.add(rotor);
    rotors.push(rotor);
  }

  return {
    group,
    rotors,
    dispose() {
      group.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
      });
    },
  };
}

export function createMultiplayer({
  scene,
  worldRefGetter,
  onStatusChange,
  onPlayersChange,
  onWorldSync,
  onFeedEvent,
}) {
  let peer = null;
  let role = 'offline'; // 'offline' | 'host' | 'client'
  let roomCode = '';
  let myPeerId = '';
  let localName = 'Ranger';
  let localMeta = {
    appearance: { ...DEFAULT_APPEARANCE },
    gear: null,
    vehicleId: 'ranger',
    vehicleColor: '#3f5e45',
  };
  let localWorldMeta = {
    biomeId: 'valley',
    timeIndex: 1,
    weatherIndex: 0,
  };

  // Host connections map: peerId -> DataConnection
  const hostConns = new Map();
  // Client connection to host
  let hostConn = null;
  let connectTimeout = null;
  let lastSendAt = 0;
  let hostLatestState = null;

  // Remote player state + 3D objects: peerId -> entry
  const remotePlayers = new Map();

  function emitStatus(state, message = '') {
    onStatusChange?.({ role, roomCode, state, message });
  }

  function emitRoster() {
    const list = [];
    if (role !== 'offline') {
      list.push({
        id: myPeerId || 'self',
        name: localName,
        isSelf: true,
        isHost: role === 'host',
        biomeId: localWorldMeta.biomeId,
      });
      for (const [id, entry] of remotePlayers) {
        list.push({
          id,
          name: entry.name,
          isSelf: false,
          isHost: role === 'client' && id === hostConn?.peer,
          biomeId: entry.state.biomeId || 'valley',
        });
      }
    }
    onPlayersChange?.(list);
  }

  function createRemoteEntry(id, meta = {}) {
    if (remotePlayers.has(id)) return remotePlayers.get(id);

    const avatar = createAvatar(meta.appearance || DEFAULT_APPEARANCE);
    if (meta.gear) avatar.setCameraRig(meta.gear);
    avatar.group.visible = false;
    scene.add(avatar.group);

    const tag = makeNameTagSprite(meta.name || 'Ranger');
    avatar.group.add(tag.sprite);

    const car = createCar(scene, worldRefGetter());
    car.setVehicle(meta.vehicleId || 'ranger');
    car.setVehicleColor(meta.vehicleColor || '#3f5e45');
    car.carGroup.visible = false;

    const drone = createRemoteDroneMesh();
    drone.group.visible = false;
    scene.add(drone.group);

    const entry = {
      id,
      name: meta.name || 'Ranger',
      appearance: meta.appearance || { ...DEFAULT_APPEARANCE },
      gear: meta.gear || null,
      vehicleId: meta.vehicleId || 'ranger',
      vehicleColor: meta.vehicleColor || '#3f5e45',
      avatar,
      tag,
      car,
      drone,
      hasTarget: false,
      state: {
        biomeId: 'valley',
        x: 0,
        y: 0,
        z: 0,
        yaw: 0,
        moving: false,
        sprinting: false,
        sneaking: false,
        driving: false,
        carX: 0,
        carY: 0,
        carZ: 0,
        carYaw: 0,
        carLights: false,
        droneActive: false,
        droneX: 0,
        droneY: 0,
        droneZ: 0,
        droneYaw: 0,
      },
      renderPos: new THREE.Vector3(),
      renderYaw: 0,
      renderCarPos: new THREE.Vector3(),
      renderCarYaw: 0,
      renderDronePos: new THREE.Vector3(),
      renderDroneYaw: 0,
    };

    remotePlayers.set(id, entry);
    return entry;
  }

  function removeRemoteEntry(id) {
    const entry = remotePlayers.get(id);
    if (!entry) return;
    scene.remove(entry.avatar.group);
    scene.remove(entry.car.carGroup);
    scene.remove(entry.drone.group);
    entry.tag.dispose();
    entry.avatar.dispose();
    entry.drone.dispose();
    entry.car.carGroup.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
    remotePlayers.delete(id);
  }

  function applyRemoteLook(entry, meta) {
    if (!entry || !meta) return;
    if (meta.name && meta.name !== entry.name) {
      entry.name = meta.name;
      entry.tag.setText(meta.name);
    }
    if (meta.appearance) {
      entry.appearance = meta.appearance;
      entry.avatar.applyAppearance(meta.appearance);
    }
    if (meta.gear) {
      entry.gear = meta.gear;
      entry.avatar.setCameraRig(meta.gear);
    }
    if (meta.vehicleId) {
      entry.vehicleId = meta.vehicleId;
      entry.car.setVehicle(meta.vehicleId);
    }
    if (meta.vehicleColor) {
      entry.vehicleColor = meta.vehicleColor;
      entry.car.setVehicleColor(meta.vehicleColor);
    }
  }

  function applyRemoteState(entry, st) {
    if (!entry || !st) return;
    Object.assign(entry.state, st);
    if (!entry.hasTarget) {
      entry.hasTarget = true;
      entry.renderPos.set(st.x || 0, st.y || 0, st.z || 0);
      entry.renderYaw = st.yaw || 0;
      entry.renderCarPos.set(st.carX || 0, st.carY || 0, st.carZ || 0);
      entry.renderCarYaw = st.carYaw || 0;
      entry.renderDronePos.set(st.droneX || 0, st.droneY || 0, st.droneZ || 0);
      entry.renderDroneYaw = st.droneYaw || 0;
    }
  }

  function cleanupPeer() {
    clearTimeout(connectTimeout);
    connectTimeout = null;
    for (const conn of hostConns.values()) {
      try { conn.close(); } catch {}
    }
    hostConns.clear();
    if (hostConn) {
      try { hostConn.close(); } catch {}
      hostConn = null;
    }
    if (peer) {
      try { peer.destroy(); } catch {}
      peer = null;
    }
    for (const id of [...remotePlayers.keys()]) {
      removeRemoteEntry(id);
    }
    role = 'offline';
    roomCode = '';
    myPeerId = '';
    hostLatestState = null;
    emitRoster();
  }

  function handleHostIncomingData(senderId, data) {
    if (!data || typeof data !== 'object') return;
    if (data.type === 'hello') {
      const entry = createRemoteEntry(senderId, data);
      applyRemoteLook(entry, data);
      emitRoster();
      onFeedEvent?.({ kind: 'system', text: `${entry.name} joined the room` });
      // Send welcome snapshot to the new client
      const conn = hostConns.get(senderId);
      if (conn?.open) {
        conn.send({
          type: 'welcome',
          hostId: myPeerId,
          biomeId: localWorldMeta.biomeId,
          timeIndex: localWorldMeta.timeIndex,
          weatherIndex: localWorldMeta.weatherIndex,
          players: buildHostSnapshotPlayers(),
        });
      }
    } else if (data.type === 'state') {
      const entry = remotePlayers.get(senderId);
      if (entry) applyRemoteState(entry, data.state);
    } else if (data.type === 'look') {
      const entry = remotePlayers.get(senderId);
      if (entry) {
        applyRemoteLook(entry, data);
        emitRoster();
      }
    } else if (data.type === 'photo') {
      const entry = remotePlayers.get(senderId);
      const who = entry?.name || 'Ranger';
      onFeedEvent?.({ kind: 'photo', name: who, ...data });
      broadcastFromHost({ type: 'photo', name: who, speciesName: data.speciesName, stars: data.stars, payout: data.payout, isNew: data.isNew }, senderId);
    } else if (data.type === 'chat') {
      const entry = remotePlayers.get(senderId);
      const who = entry?.name || 'Ranger';
      const text = String(data.text || '').trim().slice(0, 140);
      if (!text) return;
      onFeedEvent?.({ kind: 'chat', name: who, text });
      broadcastFromHost({ type: 'chat', name: who, text }, senderId);
    }
  }

  function buildHostSnapshotPlayers() {
    const players = [
      {
        id: myPeerId,
        name: localName,
        meta: localMeta,
        state: hostLatestState || {
          biomeId: localWorldMeta.biomeId,
          x: 0,
          y: 0,
          z: 0,
          yaw: 0,
          moving: false,
          sprinting: false,
          sneaking: false,
          driving: false,
          carX: 0,
          carY: 0,
          carZ: 0,
          carYaw: 0,
          carLights: false,
          droneActive: false,
          droneX: 0,
          droneY: 0,
          droneZ: 0,
          droneYaw: 0,
        },
      },
    ];
    for (const [id, entry] of remotePlayers) {
      players.push({
        id,
        name: entry.name,
        meta: {
          appearance: entry.appearance,
          gear: entry.gear,
          vehicleId: entry.vehicleId,
          vehicleColor: entry.vehicleColor,
        },
        state: entry.state,
      });
    }
    return players;
  }

  function broadcastFromHost(payload, excludeId = null) {
    for (const [id, conn] of hostConns) {
      if (id === excludeId || !conn.open) continue;
      try { conn.send(payload); } catch {}
    }
  }

  function handleClientIncomingData(data) {
    if (!data || typeof data !== 'object') return;
    if (data.type === 'welcome' || data.type === 'snapshot') {
      if (data.type === 'welcome') {
        emitStatus('connected', `Connected to room ${roomCode}`);
      }
      if (
        data.biomeId !== localWorldMeta.biomeId ||
        data.timeIndex !== localWorldMeta.timeIndex ||
        data.weatherIndex !== localWorldMeta.weatherIndex
      ) {
        onWorldSync?.({
          biomeId: data.biomeId,
          timeIndex: data.timeIndex,
          weatherIndex: data.weatherIndex,
        });
      }
      if (Array.isArray(data.players)) {
        const seen = new Set();
        for (const p of data.players) {
          if (!p.id || p.id === myPeerId) continue;
          seen.add(p.id);
          const isNewPeer = !remotePlayers.has(p.id);
          const entry = createRemoteEntry(p.id, { name: p.name, ...(p.meta || {}) });
          if (isNewPeer || p.meta) applyRemoteLook(entry, { name: p.name, ...(p.meta || {}) });
          if (p.state) applyRemoteState(entry, p.state);
        }
        for (const id of [...remotePlayers.keys()]) {
          if (!seen.has(id)) removeRemoteEntry(id);
        }
        emitRoster();
      }
    } else if (data.type === 'photo') {
      onFeedEvent?.({ kind: 'photo', ...data });
    } else if (data.type === 'chat') {
      onFeedEvent?.({ kind: 'chat', name: data.name, text: data.text });
    } else if (data.type === 'peer-left') {
      if (data.peerId) removeRemoteEntry(data.peerId);
      onFeedEvent?.({ kind: 'system', text: `${data.name || 'A ranger'} left the room` });
      emitRoster();
    }
  }

  function hostRoom(attempt = 0) {
    cleanupPeer();
    const code = String(Math.floor(1000 + Math.random() * 9000));
    role = 'host';
    roomCode = code;
    emitStatus('connecting', `Creating room ${code}…`);

    const targetId = ROOM_PREFIX + code;
    const p = new Peer(targetId, PEER_OPTIONS);
    peer = p;

    p.on('open', (id) => {
      if (peer !== p) return;
      myPeerId = id;
      emitStatus('hosting', `Room ${code} is live`);
      emitRoster();
      onFeedEvent?.({ kind: 'system', text: `Hosting room ${code}` });
    });

    p.on('connection', (conn) => {
      if (peer !== p) return;
      if (conn.open) hostConns.set(conn.peer, conn);
      conn.on('open', () => {
        hostConns.set(conn.peer, conn);
      });
      conn.on('data', (data) => handleHostIncomingData(conn.peer, data));
      conn.on('close', () => {
        const entry = remotePlayers.get(conn.peer);
        const leftName = entry?.name || 'A ranger';
        hostConns.delete(conn.peer);
        removeRemoteEntry(conn.peer);
        emitRoster();
        onFeedEvent?.({ kind: 'system', text: `${leftName} left the room` });
        broadcastFromHost({ type: 'peer-left', peerId: conn.peer, name: leftName });
      });
    });

    p.on('disconnected', () => {
      if (peer === p && !p.destroyed) {
        try { p.reconnect(); } catch {}
      }
    });

    p.on('error', (err) => {
      if (peer !== p) return;
      if (err?.type === 'unavailable-id' && attempt < 5) {
        hostRoom(attempt + 1);
        return;
      }
      emitStatus('error', err?.message || 'Could not start room');
      cleanupPeer();
    });
  }

  function joinRoom(rawCode) {
    const code = String(rawCode || '').replace(/\D/g, '').slice(0, 4);
    if (code.length !== 4) {
      emitStatus('error', 'Enter a valid 4-digit code');
      return false;
    }

    cleanupPeer();
    role = 'client';
    roomCode = code;
    emitStatus('connecting', `Joining room ${code}…`);

    const p = new Peer(undefined, PEER_OPTIONS);
    peer = p;

    connectTimeout = setTimeout(() => {
      if (role === 'client' && (!hostConn || !hostConn.open)) {
        emitStatus('error', `Room ${code} timed out (host offline or strict NAT)`);
        cleanupPeer();
      }
    }, 25000);

    p.on('open', (id) => {
      if (peer !== p) return;
      myPeerId = id;
      emitStatus('connecting', `Dialing room ${code}…`);
      const conn = p.connect(ROOM_PREFIX + code, { reliable: true, serialization: 'json' });
      hostConn = conn;

      const sendHello = () => {
        clearTimeout(connectTimeout);
        connectTimeout = null;
        conn.send({
          type: 'hello',
          name: localName,
          ...localMeta,
        });
        emitStatus('connected', `Joined room ${code}`);
        emitRoster();
        onFeedEvent?.({ kind: 'system', text: `Joined room ${code}` });
      };

      if (conn.open) sendHello();
      else conn.on('open', sendHello);

      conn.on('data', handleClientIncomingData);

      conn.on('close', () => {
        if (peer !== p) return;
        emitStatus('error', `Disconnected from room ${code}`);
        onFeedEvent?.({ kind: 'system', text: 'Host closed the room' });
        cleanupPeer();
      });

      conn.on('error', () => {
        if (peer !== p) return;
        emitStatus('error', `Could not reach room ${code}`);
        cleanupPeer();
      });
    });

    p.on('error', (err) => {
      if (peer !== p) return;
      const msg = err?.type === 'peer-unavailable'
        ? `Room ${code} is not online`
        : err?.message || 'Connection failed';
      emitStatus('error', msg);
      cleanupPeer();
    });

    return true;
  }

  function leaveRoom() {
    if (role === 'offline') return;
    cleanupPeer();
    emitStatus('offline', 'Offline (Solo)');
    onFeedEvent?.({ kind: 'system', text: 'Left online room' });
  }

  function setLocalIdentity({ name, appearance, gear, vehicleId, vehicleColor }) {
    if (name) localName = String(name).trim().slice(0, 18) || 'Ranger';
    if (appearance) localMeta.appearance = appearance;
    if (gear) localMeta.gear = gear;
    if (vehicleId) localMeta.vehicleId = vehicleId;
    if (vehicleColor) localMeta.vehicleColor = vehicleColor;

    if (role === 'client' && hostConn?.open) {
      hostConn.send({ type: 'look', name: localName, ...localMeta });
    } else if (role === 'host') {
      emitRoster();
    }
  }

  function setLocalWorldMeta({ biomeId, timeIndex, weatherIndex }) {
    if (biomeId !== undefined) localWorldMeta.biomeId = biomeId;
    if (timeIndex !== undefined) localWorldMeta.timeIndex = timeIndex;
    if (weatherIndex !== undefined) localWorldMeta.weatherIndex = weatherIndex;
  }

  function sendChat(text) {
    const clean = String(text || '').trim().slice(0, 140);
    if (!clean || role === 'offline') return;
    onFeedEvent?.({ kind: 'chat', name: localName, text: clean });
    if (role === 'host') {
      broadcastFromHost({ type: 'chat', name: localName, text: clean });
    } else if (hostConn?.open) {
      hostConn.send({ type: 'chat', text: clean });
    }
  }

  function broadcastPhoto(photoInfo) {
    if (role === 'offline' || !photoInfo) return;
    if (role === 'host') {
      broadcastFromHost({ type: 'photo', name: localName, ...photoInfo });
    } else if (hostConn?.open) {
      hostConn.send({ type: 'photo', ...photoInfo });
    }
  }

  function update(dt, elapsed, localState) {
    if (role === 'offline') return;

    const now = performance.now();
    hostLatestState = localState;

    if (now - lastSendAt >= SEND_INTERVAL_MS) {
      lastSendAt = now;
      if (role === 'host') {
        broadcastFromHost({
          type: 'snapshot',
          biomeId: localWorldMeta.biomeId,
          timeIndex: localWorldMeta.timeIndex,
          weatherIndex: localWorldMeta.weatherIndex,
          players: buildHostSnapshotPlayers(),
        });
      } else if (role === 'client' && hostConn?.open) {
        hostConn.send({ type: 'state', state: localState });
      }
    }

    const alpha = Math.min(1, dt * 12);
    const localBiome = localWorldMeta.biomeId;

    for (const entry of remotePlayers.values()) {
      const st = entry.state;
      const sameBiome = entry.hasTarget && st.biomeId === localBiome;

      entry.avatar.group.visible = sameBiome;
      entry.car.carGroup.visible = sameBiome;
      entry.drone.group.visible = sameBiome && !!st.droneActive;

      if (!sameBiome) continue;

      _tmpPos.set(st.x, st.y, st.z);
      _tmpCarPos.set(st.carX, st.carY, st.carZ);
      entry.renderPos.lerp(_tmpPos, alpha);
      entry.renderYaw = lerpAngle(entry.renderYaw, st.yaw, alpha);

      entry.renderCarPos.lerp(_tmpCarPos, alpha);
      entry.renderCarYaw = lerpAngle(entry.renderCarYaw, st.carYaw, alpha);

      entry.car.carGroup.position.copy(entry.renderCarPos);
      entry.car.carGroup.rotation.set(0, entry.renderCarYaw, 0);
      entry.car.setHeadlights(!!st.carLights);

      if (st.driving) {
        _tmpSeat.set(
          entry.vehicleId === 'buggy' ? -0.34 : -0.44,
          entry.vehicleId === 'buggy' ? 0.56 : 0.72,
          entry.vehicleId === 'van' ? 0.42 : 0.12
        );
        _tmpSeat.applyAxisAngle(_yAxis, entry.renderCarYaw);
        entry.avatar.group.position.copy(entry.renderCarPos).add(_tmpSeat);
        entry.avatar.group.rotation.set(0, entry.renderCarYaw, 0);
        entry.avatar.animate(dt, elapsed, { seated: true });
      } else {
        entry.avatar.group.position.copy(entry.renderPos);
        entry.avatar.group.rotation.set(0, entry.renderYaw, 0);
        entry.avatar.animate(dt, elapsed, {
          moving: !!st.moving,
          sprinting: !!st.sprinting,
          sneaking: !!st.sneaking,
          seated: false,
        });
      }

      if (st.droneActive) {
        _tmpDronePos.set(st.droneX, st.droneY, st.droneZ);
        entry.renderDronePos.lerp(_tmpDronePos, alpha);
        entry.renderDroneYaw = lerpAngle(entry.renderDroneYaw, st.droneYaw, alpha);
        entry.drone.group.position.copy(entry.renderDronePos);
        entry.drone.group.rotation.set(0, entry.renderDroneYaw, 0);
        for (const r of entry.drone.rotors) r.rotation.y += dt * 36;
      }
    }
  }

  return {
    hostRoom,
    joinRoom,
    leaveRoom,
    setLocalIdentity,
    setLocalWorldMeta,
    sendChat,
    broadcastPhoto,
    update,
    get role() { return role; },
    get roomCode() { return roomCode; },
    get playerCount() { return role === 'offline' ? 1 : remotePlayers.size + 1; },
  };
}
