
// Copyright (c) Minime
// SPDX-License-Identifier: Apache-2.0

module minime::core {
    use sui::object::{Self, UID};
    use sui::transfer;
    use sui::tx_context::{Self, TxContext};
    use std::string::{Self, String};
    use std::vector;

    /// 1. IdentityObject: Represents the user's on-chain identity.
    struct IdentityObject has key, store {
        id: UID,
        owner_address: address,
        name: String,
        email: String,
        created_at: u64
    }

    /// 2. PermissionObject: Represents a connected app permission.
    struct PermissionObject has key, store {
        id: UID,
        app_name: String,
        walrus_blob_id: String, // Encrypted token stored on Walrus
        scopes: vector<String>,
        created_at: u64
    }

    /// 3. MemoryObject: Represents a stored user memory.
    struct MemoryObject has key, store {
        id: UID,
        hash: String,             // Hash of the content
        walrus_blob_id: String,   // Pointer to the content in Walrus
        timestamp: u64,
        memory_type: String,      // "voice", "text", "file"
        tags: vector<String>      // AI-generated tags
    }

    /// 4. AutomationObject: Represents an active automation rule.
    struct AutomationObject has key, store {
        id: UID,
        walrus_blob_id: String, // Pointer to structured automation details in Walrus
        spending_limit: u64,    // Max amount (if financial)
        frequency: u64,         // Interval in ms
        last_executed: u64,     // Timestamp
        is_active: bool,
        created_at: u64
    }

    // =========================================================================
    // Entry Functions
    // =========================================================================

    /// Mint a new IdentityObject for the user
    public entry fun mint_identity(
        name: vector<u8>,
        email: vector<u8>,
        ctx: &mut TxContext
    ) {
        let sender = tx_context::sender(ctx);
        let identity = IdentityObject {
            id: object::new(ctx),
            owner_address: sender,
            name: string::utf8(name),
            email: string::utf8(email),
            created_at: tx_context::epoch(ctx) // Approximate timestamp
        };
        transfer::transfer(identity, sender);
    }

    /// Mint a PermissionObject after connecting an app
    public entry fun mint_permission(
        app_name: vector<u8>,
        walrus_blob_id: vector<u8>,
        scopes: vector<vector<u8>>,
        ctx: &mut TxContext
    ) {
        let mut scopes_str = vector::empty<String>();
        let len = vector::length(&scopes);
        let mut i = 0;
        while (i < len) {
            let scope_bytes = *vector::borrow(&scopes, i);
            vector::push_back(&mut scopes_str, string::utf8(scope_bytes));
            i = i + 1;
        };

        let permission = PermissionObject {
            id: object::new(ctx),
            app_name: string::utf8(app_name),
            walrus_blob_id: string::utf8(walrus_blob_id),
            scopes: scopes_str,
            created_at: tx_context::epoch(ctx)
        };
        transfer::transfer(permission, tx_context::sender(ctx));
    }

    /// Mint a MemoryObject after uploading to Walrus
    public entry fun mint_memory(
        hash: vector<u8>,
        walrus_blob_id: vector<u8>,
        memory_type: vector<u8>,
        tags: vector<vector<u8>>,
        ctx: &mut TxContext
    ) {
        let mut tags_str = vector::empty<String>();
        let len = vector::length(&tags);
        let mut i = 0;
        while (i < len) {
            let tag_bytes = *vector::borrow(&tags, i);
            vector::push_back(&mut tags_str, string::utf8(tag_bytes));
            i = i + 1;
        };

        let memory = MemoryObject {
            id: object::new(ctx),
            hash: string::utf8(hash),
            walrus_blob_id: string::utf8(walrus_blob_id),
            timestamp: tx_context::epoch(ctx),
            memory_type: string::utf8(memory_type),
            tags: tags_str
        };
        transfer::transfer(memory, tx_context::sender(ctx));
    }

    /// Mint an AutomationObject with financial constraints
    public entry fun mint_automation(
        walrus_blob_id: vector<u8>,
        spending_limit: u64,
        frequency: u64,
        ctx: &mut TxContext
    ) {
        let automation = AutomationObject {
            id: object::new(ctx),
            walrus_blob_id: string::utf8(walrus_blob_id),
            spending_limit: spending_limit,
            frequency: frequency,
            last_executed: 0,
            is_active: true,
            created_at: tx_context::epoch(ctx)
        };
        transfer::transfer(automation, tx_context::sender(ctx));
    }
}
