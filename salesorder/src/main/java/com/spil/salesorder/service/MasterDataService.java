package com.spil.salesorder.service;

import com.spil.salesorder.model.Client;
import com.spil.salesorder.model.Item;
import com.spil.salesorder.repository.ClientRepository;
import com.spil.salesorder.repository.ItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MasterDataService {
    
    private final ClientRepository clientRepository;
    private final ItemRepository itemRepository;

    public List<Client> getAllClients() {
        return clientRepository.findAll();
    }

    public List<Item> getAllItems() {
        return itemRepository.findAll();
    }
    
    public Client saveClient(Client client) {
        return clientRepository.save(client);
    }
    
    public Item saveItem(Item item) {
        return itemRepository.save(item);
    }
}
